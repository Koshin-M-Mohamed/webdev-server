import model from "./model";

export default function EnrollmentsDao() {
  async function enrollUserInCourse(userId: string, courseId: string) {
    try {
      return await model.create({
        user: userId,
        course: courseId,
        _id: `${userId}-${courseId}`,
      });
    } catch (error) {
      if (error?.code === 11000) {
        const existing = await model.findOne({ user: userId, course: courseId });
        if (existing) return existing;
      }
      throw error;
    }
  }

  function unenrollUserFromCourse(user: string, course: string) {
    return model.deleteOne({ user, course });
  }

  function unenrollAllUsersFromCourse(courseId: string) {
    return model.deleteMany({ course: courseId });
  }

  async function findCoursesForUser(userId: string) {
    const enrollments = await model.find({ user: userId }).populate("course");
    return enrollments.map((enrollment) => enrollment.course).filter((course) => course != null);
  }

  async function findUsersForCourse(courseId: string) {
    const enrollments = await model.find({ course: courseId }).populate("user");
    return enrollments.map((enrollment) => enrollment.user).filter((user) => user != null);
  }

  return {
    enrollUserInCourse,
    unenrollUserFromCourse,
    unenrollAllUsersFromCourse,
    findCoursesForUser,
    findUsersForCourse,
  };
}
