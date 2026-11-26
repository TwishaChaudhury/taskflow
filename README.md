# TaskFlow

A full-stack task management and Kanban workspace built with **React + Vite**, **Node.js + Express**, and **SQLite (`better-sqlite3`)**.

## Features

- **Kanban Board Columns:** Organize tasks across **To Do**, **In Progress**, and **Completed** with live item counts.
- **Create Task Modal:** Add tasks with title, category, priority (`Low`, `Medium`, `High`), and due date.
- **Search & Filters:** Filter tasks by category and priority, or search by keyword.
- **Inline Editing & Deletion:** Edit task titles directly or remove tasks.
- **Persistent Storage:** All tasks are stored in a local SQLite database (`server/taskflow.db`).
- **Interactive Background:** Subtle cursor-reactive and ambient gradient background styling.

## Tech Stack

- **Frontend:** React, Vite, CSS3
- **Backend:** Node.js, Express, CORS, dotenv, Nodemon
- **Database:** SQLite via `better-sqlite3`

## Project Structure

```text
taskflow/
├── client/          # React + Vite frontend
│   ├── src/
│   └── package.json
├── server/          # Express + SQLite backend
│   ├── db.js
│   ├── index.js
│   └── package.json
├── .gitignore
└── README.md