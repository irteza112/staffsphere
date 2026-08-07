/*
  Authors: Irteza Hassan, Jireh Agbozo, and Joshua Wijaya
  Date: August 2026
  Program Description: This layout protects the Add Employee page.
  Only authenticated administrators can access this route.
*/

import {
  getServerSession,
} from "next-auth";

import {
  redirect,
} from "next/navigation";

import {
  authOptions,
} from "@/auth";

export default async function AddEmployeeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session =
    await getServerSession(
      authOptions
    );

  if (!session) {
    redirect("/login");
  }

  if (
    session.user.role !==
    "admin"
  ) {
    redirect("/employees");
  }

  return <>{children}</>;
}