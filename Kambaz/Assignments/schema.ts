import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    _id: String,
    title: String,
    description: String,
    points: Number,
    due: String,
    available: String,
    until: String,
    course: String,
    group: String,
    displayGradeAs: String,
    submissionType: String,
    onlineEntryOptions: {
      textEntry: Boolean,
      websiteUrl: Boolean,
      mediaRecordings: Boolean,
      studentAnnotation: Boolean,
      fileUpload: Boolean,
    },
    assignTo: String,
    notes: String,
  },
  { collection: "assignments" }
);

export default schema;
