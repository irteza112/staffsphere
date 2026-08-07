/*
  Author: Irteza Hassan
  Date: August 5, 2026
  Program Description: This model defines the structure of an employee record
  stored in MongoDB. It validates employee input such as name, email, department,
  position, salary, status, and hire date. The model is used by the REST APIs
  to create, retrieve, update, and delete employee records.
*/

import mongoose, { Schema, models } from "mongoose";

const employeeSchema = new Schema(
  {
    firstName: {
      type: String,
      required: [true, "First name is required"],
      trim: true,
      minlength: 2,
      maxlength: 50,
    },

    lastName: {
      type: String,
      required: [true, "Last name is required"],
      trim: true,
      minlength: 2,
      maxlength: 50,
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },

    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
    },

    department: {
      type: String,
      required: [true, "Department is required"],
      trim: true,
    },

    position: {
      type: String,
      required: [true, "Position is required"],
      trim: true,
    },

    salary: {
      type: Number,
      required: [true, "Salary is required"],
      min: [0, "Salary cannot be negative"],
    },

    employmentStatus: {
      type: String,
      enum: ["Active", "Inactive", "On Leave"],
      default: "Active",
    },

    hireDate: {
      type: Date,
      required: [true, "Hire date is required"],
    },
  },
  {
    timestamps: true,
  }
);

const Employee =
  models.Employee || mongoose.model("Employee", employeeSchema);

export default Employee;