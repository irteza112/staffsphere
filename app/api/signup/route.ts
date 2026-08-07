/*
  Authors: Irteza Hassan, Jireh Agbozo, and Joshua Wijaya
  Date: August 2026
  Program Description: This API route provides public StaffSphere sign-up.
  New accounts are always created with regular user access. User input is
  validated and passwords are securely hashed before storage in MongoDB.
  Administrator accounts cannot be created through this public endpoint.
*/

import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";

import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();

    const {
      name,
      email,
      password,
    } = body;

    if (
      !name?.trim() ||
      !email?.trim() ||
      !password
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Name, email, and password are required.",
        },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Password must contain at least 8 characters.",
        },
        { status: 400 }
      );
    }

    const cleanEmail = email
      .toLowerCase()
      .trim();

    const existingUser =
      await User.findOne({
        email: cleanEmail,
      });

    if (existingUser) {
      return NextResponse.json(
        {
          success: false,
          message:
            "An account with this email already exists.",
        },
        { status: 409 }
      );
    }

    const hashedPassword =
      await bcrypt.hash(
        password,
        12
      );

    const user =
      await User.create({
        name: name.trim(),
        email: cleanEmail,
        password: hashedPassword,

        // Public signup is ALWAYS regular user.
        role: "user",
      });

    return NextResponse.json(
      {
        success: true,
        message:
          "Account created successfully.",

        data: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(
      "Signup error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to create account.",
      },
      { status: 500 }
    );
  }
}