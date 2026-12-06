import { v4 as uuidv4 } from "uuid";
import model from "./model";

export default function AssignmentsDao() {
  function findAssignmentsForCourse(courseId: string) {
    return model.find({ course: courseId });
  }

  function createAssignment(assignment) {
    const newAssignment = { ...assignment, _id: uuidv4() };
    return model.create(newAssignment);
  }

  async function updateAssignment(assignmentId: string, assignmentUpdates) {
    const status = await model.updateOne({ _id: assignmentId }, { $set: assignmentUpdates });
    return status.matchedCount > 0 ? model.findById(assignmentId) : null;
  }

  function deleteAssignment(assignmentId: string) {
    return model.deleteOne({ _id: assignmentId });
  }

  return { findAssignmentsForCourse, createAssignment, updateAssignment, deleteAssignment };
}
