/*
  Authors: Irteza Hassan, Jireh Agbozo, and Joshua Wijaya
  Date: August 2026
  Program Description: This API route manages StaffSphere application users.
  Only authenticated administrators can view or create user accounts.
  Passwords are securely hashed using bcrypt before being stored in MongoDB.
*/

import {
  NextRequest,
  NextResponse,
} from "next/server";

import {
  getServerSession,
} from "next-auth";

import bcrypt from "bcryptjs";

import {
  authOptions,
} from "@/auth";

import {
  connectDB,
} from "@/lib/mongodb";

import User from "@/models/User";

/*
  GET
  Only administrators can retrieve application users.
*/
export async function GET() {
  try {
    const session =
      await getServerSession(
        authOptions
      );

    if (!session) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Authentication required.",
        },
        { status: 401 }
      );
    }

    if (
      session.user.role !==
      "admin"
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Administrator access is required.",
        },
        { status: 403 }
      );
    }

    await connectDB();

    const users =
      await User.find({})
        .select("-password")
        .sort({
          createdAt: -1,
        })
        .lean();

    return NextResponse.json(
      {
        success: true,
        count: users.length,
        data: users,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "GET users error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to retrieve users.",
      },
      { status: 500 }
    );
  }
}

/*
  POST
  Only administrators can create new application users.
*/
export async function POST(
  request: NextRequest
) {
  try {
    const session =
      await getServerSession(
        authOptions
      );

    if (!session) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Authentication required.",
        },
        { status: 401 }
      );
    }

    if (
      session.user.role !==
      "admin"
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Administrator access is required to create users.",
        },
        { status: 403 }
      );
    }

    await connectDB();

    const body =
      await request.json();

    const {
      name,
      email,
      password,
      role,
    } = body;

    if (
      !name ||
      !email ||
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

    if (
      password.length < 8
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Password must contain at least 8 characters.",
        },
        { status: 400 }
      );
    }

    const cleanEmail =
      email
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
            "A user with this email already exists.",
        },
        { status: 409 }
      );
    }

    const allowedRoles = [
      "admin",
      "user",
    ];

    const selectedRole =
      allowedRoles.includes(role)
        ? role
        : "user";

    const hashedPassword =
      await bcrypt.hash(
        password,
        12
      );

    const user =
      await User.create({
        name:
          name.trim(),

        email:
          cleanEmail,

        password:
          hashedPassword,

        role:
          selectedRole,
      });

    return NextResponse.json(
      {
        success: true,
        message:
          "User created successfully.",

        data: {
          id:
            user._id.toString(),

          name:
            user.name,

          email:
            user.email,

          role:
            user.role,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(
      "POST user error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to create user.",
      },
      { status: 500 }
    );
  }
}