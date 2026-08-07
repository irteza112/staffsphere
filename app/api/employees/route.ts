/*
  Authors: Irteza Hassan, Jireh Agbozo, and Joshua Wijaya
  Date: August 2026
  Program Description: API route for retrieving and creating employee records.
  Authenticated users can view employees. Only administrators can create
  employee records.
*/

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import Employee from "@/models/Employee";

/*
  GET
  Authenticated users can view all employees.
*/
export async function GET() {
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

    await connectDB();

    const employees = await Employee.find({})
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(
      {
        success: true,
        count: employees.length,
        data: employees,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET employees error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to retrieve employees.",
      },
      { status: 500 }
    );
  }
}

/*
  POST
  Only administrators can create employees.
*/
export async function POST(
  request: NextRequest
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
            "Administrator access is required to add employees.",
        },
        { status: 403 }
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

    const existingEmployee =
      await Employee.findOne({
        email: cleanEmail,
      });

    if (existingEmployee) {
      return NextResponse.json(
        {
          success: false,
          message:
            "An employee with this email already exists.",
        },
        { status: 409 }
      );
    }

    const numericSalary =
      Number(salary);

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
      await Employee.create({
        firstName:
          firstName.trim(),

        lastName:
          lastName.trim(),

        email: cleanEmail,

        phone:
          phone.trim(),

        department:
          department.trim(),

        position:
          position.trim(),

        salary:
          numericSalary,

        employmentStatus:
          employmentStatus ||
          "Active",

        hireDate,
      });

    return NextResponse.json(
      {
        success: true,
        message:
          "Employee created successfully.",
        data: employee,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(
      "POST employee error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to create employee.",
      },
      { status: 500 }
    );
  }
}