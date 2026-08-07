/*
  Authors: Irteza Hassan, Jireh Agbozo, and Joshua Wijaya
  Date: August 2026
  Program Description: API route for retrieving, updating, and deleting
  individual employee records. Authenticated users can view employee details.
  Only administrators can update or delete employee records.
*/

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import mongoose from "mongoose";

import { authOptions } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import Employee from "@/models/Employee";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

/*
  GET
  Authenticated users can retrieve one employee.
*/
export async function GET(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json(
        {
          success: false,
          message: "Authentication required.",
        },
        { status: 401 }
      );
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid employee ID.",
        },
        { status: 400 }
      );
    }

    await connectDB();

    const employee = await Employee.findById(id);

    if (!employee) {
      return NextResponse.json(
        {
          success: false,
          message: "Employee not found.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: employee,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET employee error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to retrieve employee.",
      },
      { status: 500 }
    );
  }
}

/*
  PUT
  Only administrators can update employee records.
*/
export async function PUT(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json(
        {
          success: false,
          message: "Authentication required.",
        },
        { status: 401 }
      );
    }

    if (session.user.role !== "admin") {
      return NextResponse.json(
        {
          success: false,
          message:
            "Administrator access is required to update employees.",
        },
        { status: 403 }
      );
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid employee ID.",
        },
        { status: 400 }
      );
    }

    await connectDB();

    const body = await request.json();

    const {
      firstName,
      lastName,
      email,
      phone,
      department,
      position,
      salary,
      employmentStatus,
      hireDate,
    } = body;

    if (
      !firstName ||
      !lastName ||
      !email ||
      !phone ||
      !department ||
      !position ||
      salary === undefined ||
      !hireDate
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Please provide all required employee information.",
        },
        { status: 400 }
      );
    }

    const cleanEmail = email
      .toLowerCase()
      .trim();

    const duplicateEmployee =
      await Employee.findOne({
        email: cleanEmail,
        _id: {
          $ne: id,
        },
      });

    if (duplicateEmployee) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Another employee already uses this email.",
        },
        { status: 409 }
      );
    }

    const numericSalary = Number(salary);

    if (
      Number.isNaN(numericSalary) ||
      numericSalary < 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Salary must be a valid non-negative number.",
        },
        { status: 400 }
      );
    }

    const employee =
      await Employee.findByIdAndUpdate(
        id,
        {
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: cleanEmail,
          phone: phone.trim(),
          department: department.trim(),
          position: position.trim(),
          salary: numericSalary,
          employmentStatus:
            employmentStatus || "Active",
          hireDate,
        },
        {
          new: true,
          runValidators: true,
        }
      );

    if (!employee) {
      return NextResponse.json(
        {
          success: false,
          message: "Employee not found.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message:
          "Employee updated successfully.",
        data: employee,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("PUT employee error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to update employee.",
      },
      { status: 500 }
    );
  }
}

/*
  DELETE
  Only administrators can delete employee records.
*/
export async function DELETE(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json(
        {
          success: false,
          message: "Authentication required.",
        },
        { status: 401 }
      );
    }

    if (session.user.role !== "admin") {
      return NextResponse.json(
        {
          success: false,
          message:
            "Administrator access is required to delete employees.",
        },
        { status: 403 }
      );
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid employee ID.",
        },
        { status: 400 }
      );
    }

    await connectDB();

    const employee =
      await Employee.findByIdAndDelete(id);

    if (!employee) {
      return NextResponse.json(
        {
          success: false,
          message: "Employee not found.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message:
          "Employee deleted successfully.",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("DELETE employee error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to delete employee.",
      },
      { status: 500 }
    );
  }
}