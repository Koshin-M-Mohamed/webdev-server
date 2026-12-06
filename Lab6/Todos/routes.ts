import type { Express } from "express";
import TodosDao from "./dao";

export default function TodoRoutes(app: Express) {
  const dao = TodosDao();

  app.get("/lab6/todos", async (req, res) => {
    const { completed } = req.query;
    if (completed !== undefined && completed !== "true" && completed !== "false") {
      res.status(400).json({ message: "completed must be true or false" });
      return;
    }

    const todos = await dao.findTodos(completed === undefined ? undefined : completed === "true");
    res.json(todos);
  });

  app.get("/lab6/todos/:id", async (req, res) => {
    const todo = await dao.findTodoById(req.params.id);
    if (!todo) {
      res.sendStatus(404);
      return;
    }
    res.json(todo);
  });

  app.post("/lab6/todos", async (req, res) => {
    const { title, completed, description } = req.body ?? {};
    const todo = await dao.createTodo({ title, completed, description });
    res.json(todo);
  });

  app.put("/lab6/todos/:id", async (req, res) => {
    const { title, completed, description } = req.body ?? {};
    const todo = await dao.updateTodo(req.params.id, { title, completed, description });
    if (!todo) {
      res.sendStatus(404);
      return;
    }
    res.json(todo);
  });

  app.delete("/lab6/todos/:id", async (req, res) => {
    const todo = await dao.deleteTodo(req.params.id);
    if (!todo) {
      res.sendStatus(404);
      return;
    }
    res.json(todo);
  });
}
