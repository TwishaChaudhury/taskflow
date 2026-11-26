import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "http://localhost:5000/api/tasks";

const COLUMNS = [
  { key: "todo", label: "To Do" },
  { key: "in_progress", label: "In Progress" },
  { key: "completed", label: "Completed" },
];

function App() {
  const [tasks, setTasks] = useState([]);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [activeNav, setActiveNav] = useState("My Tasks");

  // Create Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Others");
  const [priority, setPriority] = useState("medium");
  const [dueDate, setDueDate] = useState("");

  // Inline edit state
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function fetchInitialTasks() {
      try {
        setError("");
        const res = await fetch(API_URL);
        if (!res.ok) throw new Error("Failed to load tasks");
        const data = await res.json();
        if (!ignore) {
          setTasks(data);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    fetchInitialTasks();
    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    function handleMouseMove(e) {
      const x = (e.clientX / window.innerWidth) * 100;
      const y = (e.clientY / window.innerHeight) * 100;
      document.documentElement.style.setProperty("--mx", `${x}%`);
      document.documentElement.style.setProperty("--my", `${y}%`);
    }

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  async function handleCreateTask(e) {
    e.preventDefault();
    if (!title.trim()) return;

    try {
      setError("");
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          category,
          priority,
          status: "todo",
          due_date: dueDate,
        }),
      });
      if (!res.ok) throw new Error("Failed to create task");
      const created = await res.json();
      setTasks((prev) => [created, ...prev]);
      setTitle("");
      setCategory("Others");
      setPriority("medium");
      setDueDate("");
      setIsModalOpen(false);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleStatusChange(task, nextStatus) {
    try {
      setError("");
      const res = await fetch(`${API_URL}/${task.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: task.title,
          category: task.category,
          priority: task.priority,
          status: nextStatus,
          due_date: task.due_date || "",
        }),
      });
      if (!res.ok) throw new Error("Failed to update status");
      const updated = await res.json();
      setTasks((prev) => prev.map((t) => (t.id === task.id ? updated : t)));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleSaveEdit(task) {
    if (!editTitle.trim()) return;
    try {
      setError("");
      const res = await fetch(`${API_URL}/${task.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editTitle.trim(),
          category: task.category,
          priority: task.priority,
          status: task.status,
          due_date: task.due_date || "",
        }),
      });
      if (!res.ok) throw new Error("Failed to save edit");
      const updated = await res.json();
      setTasks((prev) => prev.map((t) => (t.id === task.id ? updated : t)));
      setEditingId(null);
      setEditTitle("");
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteTask(id) {
    try {
      setError("");
      const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete task");
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  const categories = ["all", ...new Set(tasks.map((t) => t.category || "Others"))];

  const filteredTasks = tasks.filter((t) => {
    const matchesSearch = t.title.toLowerCase().includes(search.trim().toLowerCase());
    const matchesCategory =
      categoryFilter === "all" || (t.category || "Others") === categoryFilter;
    const matchesPriority =
      priorityFilter === "all" || (t.priority || "medium") === priorityFilter;
    return matchesSearch && matchesCategory && matchesPriority;
  });

  const navItems = ["Overview", "My Tasks", "Activity", "Projects", "Calendar", "Settings"];

  return (
    <div className="workspace">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-dot" />
          <span className="brand-name">TaskFlow</span>
        </div>

        <nav className="nav-list">
          {navItems.map((item) => (
            <button
              key={item}
              type="button"
              className={`nav-item ${activeNav === item ? "active" : ""}`}
              onClick={() => setActiveNav(item)}
            >
              <span>{item}</span>
              {item === "My Tasks" && <span className="nav-badge">{tasks.length}</span>}
            </button>
          ))}
        </nav>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <input
            type="text"
            className="search-input"
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button
            type="button"
            className="primary-btn"
            onClick={() => setIsModalOpen(true)}
          >
            + Create New
          </button>
        </header>

        <section className="content-body">
          <div className="page-head">
            <h1>{activeNav}</h1>
            <div className="filter-group">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                aria-label="Filter by category"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === "all" ? "All Category" : cat}
                  </option>
                ))}
              </select>

              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                aria-label="Filter by priority"
              >
                <option value="all">All Priority</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          {error && <p className="error-banner">{error}</p>}

          {loading ? (
            <p className="status-text">Loading tasks...</p>
          ) : (
            <div className="board-grid">
              {COLUMNS.map((col) => {
                const colTasks = filteredTasks.filter(
                  (t) => (t.status || (t.completed ? "completed" : "todo")) === col.key
                );

                return (
                  <div key={col.key} className="board-col">
                    <div className="col-header">
                      <span className={`col-pill col-${col.key}`}>{col.label}</span>
                      <span className="col-count">{colTasks.length}</span>
                    </div>

                    <div className="col-cards">
                      {colTasks.length === 0 ? (
                        <div className="empty-col">No tasks</div>
                      ) : (
                        colTasks.map((task) => {
                          const level = task.priority || "medium";
                          const currentStatus =
                            task.status || (task.completed ? "completed" : "todo");

                          return (
                            <div key={task.id} className="task-card">
                              <div className="card-top">
                                <span className="category-tag">
                                  {task.category || "Others"}
                                </span>
                                <button
                                  type="button"
                                  className="icon-delete"
                                  onClick={() => handleDeleteTask(task.id)}
                                  title="Delete task"
                                >
                                  ×
                                </button>
                              </div>

                              {editingId === task.id ? (
                                <div className="inline-edit">
                                  <input
                                    type="text"
                                    value={editTitle}
                                    onChange={(e) => setEditTitle(e.target.value)}
                                    onKeyDown={(e) => {
                                      if (e.key === "Enter") handleSaveEdit(task);
                                      if (e.key === "Escape") setEditingId(null);
                                    }}
                                  />
                                  <button
                                    type="button"
                                    className="mini-save"
                                    onClick={() => handleSaveEdit(task)}
                                  >
                                    Save
                                  </button>
                                </div>
                              ) : (
                                <h3
                                  className="card-title"
                                  onClick={() => {
                                    setEditingId(task.id);
                                    setEditTitle(task.title);
                                  }}
                                  title="Click to edit title"
                                >
                                  {task.title}
                                </h3>
                              )}

                              <div className="card-footer">
                                <span className="due-text">
                                  {task.due_date || "No due date"}
                                </span>
                                <span className={`priority-pill p-${level}`}>
                                  {level}
                                </span>
                              </div>

                              <select
                                className="status-select"
                                value={currentStatus}
                                onChange={(e) => handleStatusChange(task, e.target.value)}
                                aria-label="Move task status"
                              >
                                <option value="todo">Move to: To Do</option>
                                <option value="in_progress">Move to: In Progress</option>
                                <option value="completed">Move to: Completed</option>
                              </select>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {isModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Create New Task</h2>
              <button
                type="button"
                className="close-btn"
                onClick={() => setIsModalOpen(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="modal-form">
              <label>
                Task Title *
                <input
                  type="text"
                  placeholder="What needs to be done?"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </label>

              <div className="modal-row">
                <label>
                  Category
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <option value="Others">Others</option>
                    <option value="Design">Design</option>
                    <option value="Development">Development</option>
                    <option value="Marketing">Marketing</option>
                  </select>
                </label>

                <label>
                  Priority
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </label>
              </div>

              <label>
                Due Date
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </label>

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="primary-btn">
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;