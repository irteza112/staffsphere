"use client";

/*
  Authors: Irteza Hassan, Jireh Agbozo, and Joshua Wijaya
  Date: August 2026
  Program Description: This page displays and manages employee records stored
  in MongoDB. React hooks are used to retrieve employee data asynchronously
  through REST APIs. Administrators can create, edit, and delete employee
  records, while regular users have view-only access. The interface includes
  loading, error, empty-data, validation, authorization, and responsive states.
*/

import {
  FormEvent,
  useEffect,
  useState,
} from "react";

import Link from "next/link";
import { getSession } from "next-auth/react";

type Employee = {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  department: string;
  position: string;
  salary: number;
  employmentStatus: string;
  hireDate: string;
};

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [message, setMessage] = useState("");

  const [editingEmployee, setEditingEmployee] =
    useState<Employee | null>(null);

  const [saving, setSaving] = useState(false);

  const [role, setRole] = useState("");

  const [roleLoading, setRoleLoading] = useState(true);

  const isAdmin = role === "admin";

  /*
    Load the currently authenticated user's role.
  */
  async function loadUserRole() {
    try {
      const session = await getSession();

      setRole(
        session?.user?.role || ""
      );
    } catch (error) {
      console.error(
        "Unable to load user session:",
        error
      );

      setRole("");
    } finally {
      setRoleLoading(false);
    }
  }

  /*
    Retrieve all employee records from the API.
  */
  async function loadEmployees() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        "/api/employees",
        {
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message ||
            "Unable to load employees."
        );
      }

      setEmployees(
        result.data || []
      );
    } catch (error) {
      console.error(error);

      setError(
        error instanceof Error
          ? error.message
          : "Unable to load employee records."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUserRole();
    loadEmployees();
  }, []);

  /*
    Delete an employee.
    Only administrators can perform this action.
  */
  async function handleDelete(
    id: string
  ) {
    if (!isAdmin) {
      setError(
        "Administrator access is required to delete employees."
      );

      return;
    }

    const confirmed =
      window.confirm(
        "Are you sure you want to delete this employee?"
      );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setMessage("");

      const response = await fetch(
        `/api/employees/${id}`,
        {
          method: "DELETE",
        }
      );

      const result =
        await response.json();

      if (!response.ok) {
        throw new Error(
          result.message ||
            "Unable to delete employee."
        );
      }

      setEmployees(
        (previousEmployees) =>
          previousEmployees.filter(
            (employee) =>
              employee._id !== id
          )
      );

      setMessage(
        "Employee deleted successfully."
      );
    } catch (error) {
      console.error(error);

      setError(
        error instanceof Error
          ? error.message
          : "Unable to delete employee."
      );
    }
  }

  /*
    Open the employee edit form.
    Only administrators can edit records.
  */
  function handleEdit(
    employee: Employee
  ) {
    if (!isAdmin) {
      setError(
        "Administrator access is required to edit employees."
      );

      return;
    }

    setMessage("");
    setError("");

    setEditingEmployee({
      ...employee,

      hireDate:
        employee.hireDate
          ? employee.hireDate.substring(
              0,
              10
            )
          : "",
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  /*
    Update values inside the edit form.
  */
  function handleEditChange(
    event:
      | React.ChangeEvent<HTMLInputElement>
      | React.ChangeEvent<HTMLSelectElement>
  ) {
    if (!editingEmployee) {
      return;
    }

    const {
      name,
      value,
    } = event.target;

    setEditingEmployee({
      ...editingEmployee,
      [name]: value,
    });
  }

  /*
    Save employee changes through the API.
    Only administrators can update employee records.
  */
  async function handleUpdate(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!isAdmin) {
      setError(
        "Administrator access is required to update employees."
      );

      return;
    }

    if (!editingEmployee) {
      return;
    }

    setError("");
    setMessage("");

    if (
      !editingEmployee.firstName.trim() ||
      !editingEmployee.lastName.trim() ||
      !editingEmployee.email.trim() ||
      !editingEmployee.phone.trim() ||
      !editingEmployee.department.trim() ||
      !editingEmployee.position.trim() ||
      !editingEmployee.hireDate
    ) {
      setError(
        "Please complete all required fields."
      );

      return;
    }

    const salary = Number(
      editingEmployee.salary
    );

    if (
      Number.isNaN(salary) ||
      salary < 0
    ) {
      setError(
        "Salary must be a valid non-negative number."
      );

      return;
    }

    try {
      setSaving(true);

      const response = await fetch(
        `/api/employees/${editingEmployee._id}`,
        {
          method: "PUT",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            firstName:
              editingEmployee.firstName,

            lastName:
              editingEmployee.lastName,

            email:
              editingEmployee.email,

            phone:
              editingEmployee.phone,

            department:
              editingEmployee.department,

            position:
              editingEmployee.position,

            salary,

            employmentStatus:
              editingEmployee.employmentStatus,

            hireDate:
              editingEmployee.hireDate,
          }),
        }
      );

      const result =
        await response.json();

      if (!response.ok) {
        throw new Error(
          result.message ||
            "Unable to update employee."
        );
      }

      setEmployees(
        (previousEmployees) =>
          previousEmployees.map(
            (employee) =>
              employee._id ===
              editingEmployee._id
                ? result.data
                : employee
          )
      );

      setEditingEmployee(null);

      setMessage(
        "Employee updated successfully."
      );
    } catch (error) {
      console.error(error);

      setError(
        error instanceof Error
          ? error.message
          : "Unable to update employee."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-10">
      <div className="mx-auto max-w-7xl">
        {/* Page Header */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              Employee List
            </h1>

            <p className="mt-2 text-slate-600">
              {isAdmin
                ? "View and manage StaffSphere employee records."
                : "View StaffSphere employee records."}
            </p>

            {!roleLoading && (
              <p className="mt-1 text-sm text-slate-500">
                Access:{" "}
                <span className="font-semibold capitalize">
                  {role || "User"}
                </span>
              </p>
            )}
          </div>

          {!roleLoading &&
            isAdmin && (
              <Link
                href="/employees/add"
                className="rounded-lg bg-blue-600 px-6 py-3 text-center font-semibold text-white transition hover:bg-blue-700"
              >
                Add Employee
              </Link>
            )}
        </div>

        {/* Success Message */}
        {message && (
          <div className="mb-6 rounded-lg border border-green-200 bg-green-50 p-4 font-medium text-green-700">
            {message}
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 font-medium text-red-700">
            {error}
          </div>
        )}

        {/* Edit Employee Form - Admin Only */}
        {isAdmin &&
          editingEmployee && (
            <form
              onSubmit={
                handleUpdate
              }
              className="mb-8 rounded-xl bg-white p-8 shadow-md"
            >
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-slate-900">
                  Edit Employee
                </h2>

                <p className="mt-1 text-slate-600">
                  Update the employee
                  information below.
                </p>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block font-semibold text-slate-700">
                    First Name
                  </label>

                  <input
                    name="firstName"
                    type="text"
                    value={
                      editingEmployee.firstName
                    }
                    onChange={
                      handleEditChange
                    }
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900"
                  />
                </div>

                <div>
                  <label className="mb-2 block font-semibold text-slate-700">
                    Last Name
                  </label>

                  <input
                    name="lastName"
                    type="text"
                    value={
                      editingEmployee.lastName
                    }
                    onChange={
                      handleEditChange
                    }
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900"
                  />
                </div>

                <div>
                  <label className="mb-2 block font-semibold text-slate-700">
                    Email
                  </label>

                  <input
                    name="email"
                    type="email"
                    value={
                      editingEmployee.email
                    }
                    onChange={
                      handleEditChange
                    }
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900"
                  />
                </div>

                <div>
                  <label className="mb-2 block font-semibold text-slate-700">
                    Phone
                  </label>

                  <input
                    name="phone"
                    type="text"
                    value={
                      editingEmployee.phone
                    }
                    onChange={
                      handleEditChange
                    }
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900"
                  />
                </div>

                <div>
                  <label className="mb-2 block font-semibold text-slate-700">
                    Department
                  </label>

                  <input
                    name="department"
                    type="text"
                    value={
                      editingEmployee.department
                    }
                    onChange={
                      handleEditChange
                    }
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900"
                  />
                </div>

                <div>
                  <label className="mb-2 block font-semibold text-slate-700">
                    Position
                  </label>

                  <input
                    name="position"
                    type="text"
                    value={
                      editingEmployee.position
                    }
                    onChange={
                      handleEditChange
                    }
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900"
                  />
                </div>

                <div>
                  <label className="mb-2 block font-semibold text-slate-700">
                    Salary
                  </label>

                  <input
                    name="salary"
                    type="number"
                    min="0"
                    value={
                      editingEmployee.salary
                    }
                    onChange={
                      handleEditChange
                    }
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900"
                  />
                </div>

                <div>
                  <label className="mb-2 block font-semibold text-slate-700">
                    Hire Date
                  </label>

                  <input
                    name="hireDate"
                    type="date"
                    value={
                      editingEmployee.hireDate
                    }
                    onChange={
                      handleEditChange
                    }
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="mb-2 block font-semibold text-slate-700">
                    Employment Status
                  </label>

                  <select
                    name="employmentStatus"
                    value={
                      editingEmployee.employmentStatus
                    }
                    onChange={
                      handleEditChange
                    }
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900"
                  >
                    <option value="Active">
                      Active
                    </option>

                    <option value="Inactive">
                      Inactive
                    </option>

                    <option value="On Leave">
                      On Leave
                    </option>
                  </select>
                </div>
              </div>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700 disabled:bg-green-400"
                >
                  {saving
                    ? "Saving..."
                    : "Save Changes"}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setEditingEmployee(
                      null
                    )
                  }
                  className="rounded-lg border border-slate-300 px-6 py-3 font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

        {/* Employee Table */}
        <div className="overflow-hidden rounded-xl bg-white shadow-md">
          {loading ||
          roleLoading ? (
            <p className="p-10 text-center text-slate-600">
              Loading employees...
            </p>
          ) : employees.length ===
            0 ? (
            <div className="p-12 text-center">
              <h2 className="text-xl font-bold text-slate-900">
                No employees found
              </h2>

              <p className="mt-2 text-slate-600">
                {isAdmin
                  ? "Add your first employee to StaffSphere."
                  : "There are currently no employee records available."}
              </p>

              {isAdmin && (
                <Link
                  href="/employees/add"
                  className="mt-5 inline-block rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
                >
                  Add First Employee
                </Link>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table
                className={`w-full ${
                  isAdmin
                    ? "min-w-[1100px]"
                    : "min-w-[900px]"
                }`}
              >
                <thead className="bg-slate-800 text-white">
                  <tr>
                    <th className="p-4 text-left">
                      Name
                    </th>

                    <th className="p-4 text-left">
                      Email
                    </th>

                    <th className="p-4 text-left">
                      Department
                    </th>

                    <th className="p-4 text-left">
                      Position
                    </th>

                    <th className="p-4 text-left">
                      Salary
                    </th>

                    <th className="p-4 text-left">
                      Status
                    </th>

                    {isAdmin && (
                      <th className="p-4 text-left">
                        Actions
                      </th>
                    )}
                  </tr>
                </thead>

                <tbody>
                  {employees.map(
                    (employee) => (
                      <tr
                        key={
                          employee._id
                        }
                        className="border-b border-slate-200 text-slate-700 hover:bg-slate-50"
                      >
                        <td className="p-4 font-semibold text-slate-900">
                          {
                            employee.firstName
                          }{" "}
                          {
                            employee.lastName
                          }
                        </td>

                        <td className="p-4">
                          {
                            employee.email
                          }
                        </td>

                        <td className="p-4">
                          {
                            employee.department
                          }
                        </td>

                        <td className="p-4">
                          {
                            employee.position
                          }
                        </td>

                        <td className="p-4">
                          $
                          {employee.salary.toLocaleString()}
                        </td>

                        <td className="p-4">
                          <span
                            className={`rounded-full px-3 py-1 text-sm font-semibold ${
                              employee.employmentStatus ===
                              "Active"
                                ? "bg-green-100 text-green-700"
                                : employee.employmentStatus ===
                                    "On Leave"
                                  ? "bg-yellow-100 text-yellow-700"
                                  : "bg-red-100 text-red-700"
                            }`}
                          >
                            {
                              employee.employmentStatus
                            }
                          </span>
                        </td>

                        {isAdmin && (
                          <td className="p-4">
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  handleEdit(
                                    employee
                                  )
                                }
                                className="rounded-lg bg-amber-500 px-4 py-2 font-semibold text-white hover:bg-amber-600"
                              >
                                Edit
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  handleDelete(
                                    employee._id
                                  )
                                }
                                className="rounded-lg bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700"
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        )}
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <Link
          href="/"
          className="mt-7 inline-block font-semibold text-blue-600 hover:underline"
        >
          ← Back to Dashboard
        </Link>
      </div>
    </main>
  );
}