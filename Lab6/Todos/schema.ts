import mongoose from "mongoose";

const todoSchema = new mongoose.Schema(
  {
    _id: String,
    title: { type: String, required: true, trim: true },
    completed: { type: Boolean, default: false },
    description: String,
  },
  { collection: "todos" }
);

export default todoSchema;
