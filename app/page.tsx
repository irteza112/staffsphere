/*
  Authors: Irteza Hassan, Jireh Agbozo, and Joshua Wijaya
  Date: August 2026
  Program Description: This page is the main dashboard for the StaffSphere
  Employee Management System. It provides secure access to employee management
  features based on the authenticated user's role. Administrators can add and
  manage employees, while regular users can view employee information.
*/

import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/auth";
import LogoutButton from "@/components/LogoutButton";

export default async function Home() {
  const session = await getServerSession(authOptions);

  // Redirect users who are not logged in
  if (!session) {
    redirect("/login");
  }

  const isAdmin = session.user.role === "admin";

  return (
    <main className="min-h-screen bg-slate-100">
      {/* Hero Section */}
      <section className="bg-slate-900 text-white">
        <div className="mx-auto max-w-6xl px-6 py-16">
          {/* User Information + Logout */}
          <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-300">
                Employee Management System
              </p>

              <p className="mt-2 text-sm text-slate-300">
                Signed in as{" "}
                <span className="font-semibold text-white">
                  {session.user.name}
                </span>
                {" • "}
                <span className="capitalize">{session.user.role}</span>
              </p>
            </div>

            <LogoutButton />
          </div>

          <h1 className="max-w-3xl text-4xl font-bold leading-tight sm:text-5xl">
            Welcome to StaffSphere
          </h1>

          <p className="mt-5 max-w-2xl text-lg text-slate-300">
            Manage employee records, departments, job information, salaries,
            and employment status from one simple dashboard.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/employees"
              className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700"
            >
              View Employees
            </Link>

            {isAdmin && (
              <Link
                href="/employees/add"
                className="rounded-lg border border-slate-500 px-6 py-3 font-semibold text-white transition hover:bg-slate-800"
              >
                Add Employee
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Dashboard Section */}
      <section className="mx-auto max-w-6xl px-6 py-12">
        <h2 className="text-2xl font-bold text-slate-900">
          StaffSphere Dashboard
        </h2>

        <p className="mt-2 text-slate-600">
          Use the options below to manage employee information.
        </p>

        <div
          className={`mt-8 grid gap-6 ${
            isAdmin ? "md:grid-cols-3" : "md:grid-cols-2"
          }`}
        >
          {/* Employee Records */}
          <Link
            href="/employees"
            className="rounded-xl bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >
            <h3 className="text-lg font-bold text-slate-900">
              Employee Records
            </h3>

            <p className="mt-2 text-sm text-slate-600">
              View all current employees and their employment information.
            </p>
          </Link>

          {/* Add & Update - Admin Only */}
          {isAdmin && (
            <Link
              href="/employees/add"
              className="rounded-xl bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <h3 className="text-lg font-bold text-slate-900">
                Add & Update
              </h3>

              <p className="mt-2 text-sm text-slate-600">
                Create new employee records and update existing employee
                details.
              </p>
            </Link>
          )}

          {/* Secure Access */}
          <Link
            href="/employees"
            className="rounded-xl bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >
            <h3 className="text-lg font-bold text-slate-900">
              Secure Access
            </h3>

            <p className="mt-2 text-sm text-slate-600">
              You are signed in with{" "}
              <span className="font-semibold capitalize">
                {session.user.role}
              </span>{" "}
              access.
            </p>
          </Link>
        </div>
      </section>
    </main>
  );
}