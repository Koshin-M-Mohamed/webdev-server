import users from "./users.json";
import courses from "./courses.json";
import modules from "./modules.json";
import assignments from "./assignments.json";
import enrollments from "./enrollments.json";

import UserModel from "../Users/model";
import CourseModel from "../Courses/model";
import ModuleModel from "../Modules/model";
import AssignmentModel from "../Assignments/model";
import EnrollmentModel from "../Enrollments/model";

export default async function seedKambazDatabase() {
  if (await UserModel.countDocuments() === 0) {
    const uniqueUsers = Array.from(
      new Map(users.map((user) => [user.username, user])).values()
    );
    await UserModel.insertMany(uniqueUsers);
  }

  if (await CourseModel.countDocuments() === 0) {
    await CourseModel.insertMany(courses);
  }

  if (await ModuleModel.countDocuments() === 0) {
    await ModuleModel.insertMany(modules);
  }

  if (await AssignmentModel.countDocuments() === 0) {
    await AssignmentModel.insertMany(assignments);
  }

  if (await EnrollmentModel.countDocuments() === 0) {
    await EnrollmentModel.insertMany(
      enrollments.map(({ user, course }) => ({
        _id: `${user}-${course}`,
        user,
        course,
      }))
    );
  }
}
