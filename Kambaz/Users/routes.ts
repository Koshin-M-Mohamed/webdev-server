import type { Express, NextFunction, Request, Response } from "express";
import type { InferSchemaType } from "mongoose";
import UsersDao from "./dao";
import type userSchema from "./schema";

type User = Omit<InferSchemaType<typeof userSchema>, "password">;

declare module "express-session" {
  interface SessionData {
    currentUser?: User;
  }
}

export default function UserRoutes(app: Express) {
  const dao = UsersDao();

  const findAllUsers = async (req: Request, res: Response) => {
    const { role, name } = req.query;

    if (typeof role === "string" && role) {
      const users = await dao.findUsersByRole(role);
      res.json(users);
      return;
    }

    if (typeof name === "string" && name) {
      const users = await dao.findUsersByPartialName(name);
      res.json(users);
      return;
    }

    const users = await dao.findAllUsers();
    res.json(users);
  };

  const createUser = async (req: Request, res: Response) => {
    const user = await dao.createUser(req.body);
    res.json(user);
  };

  const findUserById = async (req: Request<{ userId: string }>, res: Response) => {
    const user = await dao.findUserById(req.params.userId);
    res.json(user);
  };

  const signin = async (req: Request, res: Response) => {
    const { username, password } = req.body;
    if (typeof username !== "string" || typeof password !== "string") {
      res.status(401).json({ message: "Unable to login. Try again later." });
      return;
    }
    const currentUser = await dao.findUserByCredentials(username, password).lean();
    if (!currentUser) {
      res.status(401).json({ message: "Unable to login. Try again later." });
      return;
    }
    req.session.currentUser = currentUser;
    res.json(currentUser);
  };

  const signup = async (req, res) => {
    const existing = await dao.findUserByUsername(req.body.username);
    if (existing) {
      res.status(400).json({ message: "Username already taken" });
      return;
    }
    const currentUser = await dao.createUser(req.body);
    req.session["currentUser"] = currentUser;
    res.json(currentUser);
  };

  const updateUser = async (req: Request<{ userId: string }>, res: Response) => {
    const { userId } = req.params;
    const userUpdates = req.body;

    await dao.updateUser(userId, userUpdates);

    const currentUser = req.session["currentUser"];

    if (currentUser && currentUser._id === userId) {
      req.session["currentUser"] = {
        ...currentUser,
        ...userUpdates,
      };
    }

    res.json(currentUser);
  };

  const profile = (req: Request, res: Response) => {
    const { currentUser } = req.session;
    if (!currentUser) {
      res.sendStatus(401);
      return;
    }
    res.json(currentUser);
  };

  const signout = (req: Request, res: Response, next: NextFunction) => {
    req.session.destroy((error) => {
      if (error) {
        next(error);
        return;
      }
      res.sendStatus(200);
    });
  };

  app.get("/api/users", findAllUsers);
  app.post("/api/users", createUser);
  app.post("/api/users/signup", signup);
  app.post("/api/users/signin", signin);
  app.post("/api/users/signout", signout);
  app.get("/api/users/profile", profile);
  app.get("/api/users/:userId", findUserById);
  app.put("/api/users/:userId", updateUser);
  app.delete("/api/users/:userId", async (req, res) => {
    const status = await dao.deleteUser(req.params.userId);
    res.json(status);
  });
}
