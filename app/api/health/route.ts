/*
  Authors: Irteza Hassan, Jireh Agbozo, and Joshua Wijaya
  Date: August 2026
  Program Description: This health endpoint verifies that the application
  can asynchronously connect to MongoDB and respond to requests. It is also
  used during concurrency testing to verify multiple simultaneous requests.
*/

import {
  NextResponse,
} from "next/server";

import {
  connectDB,
} from "@/lib/mongodb";

export async function GET() {
  try {
    await connectDB();

    return NextResponse.json(
      {
        success: true,
        message:
          "StaffSphere API and database are available.",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "Health check error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Health check failed.",
      },
      { status: 500 }
    );
  }
}