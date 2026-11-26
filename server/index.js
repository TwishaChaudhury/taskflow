const express = require("express");
const cors = require("cors");
require("dotenv").config();
const db = require("./db");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ message: "TaskFlow backend is running successfully!", status: "OK" });
});

// Get all tasks
app.get("/api/tasks", (req, res) => {
  const tasks = db.prepare("SELECT * FROM tasks ORDER BY id DESC").all();
  res.json(tasks);
});

// Create a new task from Modal
app.post("/api/tasks", (req, res) => {
  const {
    title,
    category = "Others",
    priority = "medium",
    status = "todo",
    due_date = "",
  } = req.body;

  if (!title || !title.trim()) {
    return res.status(400).json({ error: "Task title is required" });
  }

  const validPriorities = ["low", "medium", "high"];
  const validStatuses = ["todo", "in_progress", "completed"];

  const safePriority = validPriorities.includes(priority) ? priority : "medium";
  const safeStatus = validStatuses.includes(status) ? status : "todo";
  const completed = safeStatus === "completed" ? 1 : 0;

  const info = db
    .prepare(
      "INSERT INTO tasks (title, category, priority, status, due_date, completed) VALUES (?, ?, ?, ?, ?, ?)"
    )
    .run(title.trim(), category.trim() || "Others", safePriority, safeStatus, due_date, completed);

  const newTask = db.prepare("SELECT * FROM tasks WHERE id = ?").get(info.lastInsertRowid);
  res.status(201).json(newTask);
});

// Update task details or move status between columns
app.put("/api/tasks/:id", (req, res) => {
  const { id } = req.params;
  const existing = db.prepare("SELECT * FROM tasks WHERE id = ?").get(id);
  if (!existing) {
    return res.status(404).json({ error: "Task not found" });
  }

  const nextTitle = req.body.title !== undefined ? req.body.title.trim() : existing.title;
  if (!nextTitle) {
    return res.status(400).json({ error: "Task title is required" });
  }

  const nextCategory = req.body.category ?? existing.category;
  const nextPriority = req.body.priority ?? existing.priority;
  const nextStatus = req.body.status ?? existing.status;
  const nextDueDate = req.body.due_date ?? existing.due_date;
  const nextCompleted = nextStatus === "completed" ? 1 : 0;

  db.prepare(
    `UPDATE tasks
     SET title = ?, category = ?, priority = ?, status = ?, due_date = ?, completed = ?
     WHERE id = ?`
  ).run(nextTitle, nextCategory, nextPriority, nextStatus, nextDueDate, nextCompleted, id);

  const updated = db.prepare("SELECT * FROM tasks WHERE id = ?").get(id);
  res.json(updated);
});

// Delete a task
app.delete("/api/tasks/:id", (req, res) => {
  const { id } = req.params;
  const result = db.prepare("DELETE FROM tasks WHERE id = ?").run(id);
  if (result.changes === 0) {
    return res.status(404).json({ error: "Task not found" });
  }
  res.json({ message: "Task deleted" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`TaskFlow server running on port ${PORT}`);
});