import { v4 as uuidv4 } from "uuid";
import model from "./model";

type TodoFields = {
  title: string;
  completed?: boolean;
  description?: string;
};

export default function TodosDao() {
  function findTodos(completed?: boolean) {
    return model.find(completed === undefined ? {} : { completed });
  }

  function findTodoById(id: string) {
    return model.findById(id);
  }

  function createTodo(todo: TodoFields) {
    return model.create({ ...todo, _id: uuidv4() });
  }

  function updateTodo(id: string, updates: Partial<TodoFields>) {
    return model.findByIdAndUpdate(
      id,
      { $set: updates },
      { returnDocument: "after", runValidators: true }
    );
  }

  function deleteTodo(id: string) {
    return model.findByIdAndDelete(id);
  }

  return { findTodos, findTodoById, createTodo, updateTodo, deleteTodo };
}
