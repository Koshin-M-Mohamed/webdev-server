import type { Express, Request, Response } from "express";
import EnrollmentsDao from "../Enrollments/dao";
import CoursesDao from "./dao";

export default function CourseRoutes(app: Express) {
  const dao = CoursesDao();
  const enrollmentsDao = EnrollmentsDao();

  const findAllCourses = async (_req: Request, res: Response) => {
    const courses = await dao.findAllCourses();
    res.send(courses);
  };

  const findCourseById = async (req: Request<{ courseId: string }>, res: Response) => {
    const course = await dao.findCourseById(req.params.courseId);
    res.json(course);
  };

  const createCourse = async (req: Request, res: Response) => {
    const newCourse = await dao.createCourse(req.body);
    const currentUser = req.session.currentUser;
    if (currentUser) {
      await enrollmentsDao.enrollUserInCourse(currentUser._id, newCourse._id);
    }
    res.json(newCourse);
  };

  const deleteCourse = async (req: Request<{ courseId: string }>, res: Response) => {
    const { courseId } = req.params;
    await enrollmentsDao.unenrollAllUsersFromCourse(courseId);
    const status = await dao.deleteCourse(courseId);
    res.send(status);
  };

  const updateCourse = async (req: Request<{ courseId: string }>, res: Response) => {
    const { courseId } = req.params;
    const courseUpdates = req.body;
    const status = await dao.updateCourse(courseId, courseUpdates);
    res.send(status);
  };

  type EnrollmentRequest = Request<{ uid: string; cid: string }>;

  function resolveEnrollmentUser(req: EnrollmentRequest) {
    const { uid } = req.params;
    return uid === "current" ? req.session.currentUser?._id : uid;
  }

  const enrollIntoCourse = async (req: EnrollmentRequest, res: Response) => {
    const userId = resolveEnrollmentUser(req);
    if (!userId) {
      res.sendStatus(401);
      return;
    }
    const enrollment = await enrollmentsDao.enrollUserInCourse(userId, req.params.cid);
    res.json(enrollment);
  };

  const unenrollFromCourse = async (req: EnrollmentRequest, res: Response) => {
    const userId = resolveEnrollmentUser(req);
    if (!userId) {
      res.sendStatus(401);
      return;
    }
    await enrollmentsDao.unenrollUserFromCourse(userId, req.params.cid);
    res.sendStatus(200);
  };

  const findUsersForCourse = async (req: Request<{ cid: string }>, res: Response) => {
    const { cid } = req.params;
    const users = await enrollmentsDao.findUsersForCourse(cid);
    res.json(users);
  };

  app.get("/api/courses", findAllCourses);
  app.get("/api/courses/:courseId", findCourseById);
  app.post("/api/courses", createCourse);
  app.delete("/api/courses/:courseId", deleteCourse);
  app.put("/api/courses/:courseId", updateCourse);
  app.get("/api/courses/:cid/users", findUsersForCourse);
  app.get("/api/users/:userId/courses", async (req, res) => {
    const { userId } = req.params;
    const id = userId === "current" ? req.session.currentUser?._id : userId;
    if (!id) {
      res.sendStatus(401);
      return;
    }
    const courses = await enrollmentsDao.findCoursesForUser(id);
    res.json(courses);
  });
  app.post("/api/users/current/courses", async (req, res) => {
    if (!req.session.currentUser) {
      res.sendStatus(401);
      return;
    }
    await createCourse(req, res);
  });
  app.post("/api/users/:uid/courses/:cid", enrollIntoCourse);
  app.delete("/api/users/:uid/courses/:cid", unenrollFromCourse);
}
