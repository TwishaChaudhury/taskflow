const path = require("path");
const Database = require("better-sqlite3");

const dbPath = path.join(__dirname, "taskflow.db");
const db = new Database(dbPath);

db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'Others',
    priority TEXT NOT NULL DEFAULT 'medium',
    status TEXT NOT NULL DEFAULT 'todo',
    due_date TEXT DEFAULT '',
    completed INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )
`);

// Safely add new columns to your existing taskflow.db
const columns = db.prepare("PRAGMA table_info(tasks)").all().map((c) => c.name);

if (!columns.includes("priority")) {
  db.exec("ALTER TABLE tasks ADD COLUMN priority TEXT NOT NULL DEFAULT 'medium'");
}
if (!columns.includes("category")) {
  db.exec("ALTER TABLE tasks ADD COLUMN category TEXT NOT NULL DEFAULT 'Others'");
}
if (!columns.includes("status")) {
  db.exec("ALTER TABLE tasks ADD COLUMN status TEXT NOT NULL DEFAULT 'todo'");
  db.exec("UPDATE tasks SET status = 'completed' WHERE completed = 1");
}
if (!columns.includes("due_date")) {
  db.exec("ALTER TABLE tasks ADD COLUMN due_date TEXT DEFAULT ''");
}

module.exports = db;