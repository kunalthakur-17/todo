import { useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

async function api(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.detail || "Something went wrong");
  }
  return response.status === 204 ? null : response.json();
}

export default function App() {
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState("");
  const [filter, setFilter] = useState("all");
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api("/todos").then(setTodos).catch((e) => setError(e.message));
  }, []);

  async function addTodo(event) {
    event.preventDefault();
    if (!title.trim()) return;
    setError("");
    try {
      const todo = await api("/todos", { method: "POST", body: JSON.stringify({ title }) });
      setTodos((items) => [todo, ...items]);
      setTitle("");
    } catch (e) { setError(e.message); }
  }

  async function toggleTodo(todo) {
    try {
      const updated = await api(`/todos/${todo.id}`, { method: "PATCH", body: JSON.stringify({ completed: !todo.completed }) });
      setTodos((items) => items.map((item) => item.id === todo.id ? updated : item));
    } catch (e) { setError(e.message); }
  }

  async function removeTodo(id) {
    try {
      await api(`/todos/${id}`, { method: "DELETE" });
      setTodos((items) => items.filter((item) => item.id !== id));
    } catch (e) { setError(e.message); }
  }

  async function saveEdit(todo) {
    if (!editTitle.trim()) return;
    try {
      const updated = await api(`/todos/${todo.id}`, { method: "PATCH", body: JSON.stringify({ title: editTitle }) });
      setTodos((items) => items.map((item) => item.id === todo.id ? updated : item));
      setEditingId(null);
    } catch (e) { setError(e.message); }
  }

  const visibleTodos = todos.filter((todo) => filter === "all" || (filter === "completed" ? todo.completed : !todo.completed));
  const remaining = todos.filter((todo) => !todo.completed).length;

  return (
    <main className="page">
      <section className="app">
        <header><p className="eyebrow">My tasks</p><h1>Today</h1><p className="summary">{remaining} {remaining === 1 ? "task" : "tasks"} remaining</p></header>
        <form className="add-form" onSubmit={addTodo}><input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Add a task..." aria-label="New task" /><button type="submit" aria-label="Add task">+</button></form>
        {error && <p className="error" role="alert">{error}</p>}
        <nav className="filters" aria-label="Task filters">
          {["all", "active", "completed"].map((item) => <button key={item} className={filter === item ? "active" : ""} onClick={() => setFilter(item)}>{item[0].toUpperCase() + item.slice(1)}</button>)}
        </nav>
        <div className="todo-list">
          {visibleTodos.map((todo) => (
            <article className={`todo ${todo.completed ? "completed" : ""}`} key={todo.id}>
              <button className="check" onClick={() => toggleTodo(todo)} aria-label={todo.completed ? "Mark active" : "Mark completed"}>{todo.completed ? "✓" : ""}</button>
              {editingId === todo.id ? <input className="edit" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") saveEdit(todo); if (e.key === "Escape") setEditingId(null); }} autoFocus /> : <button className="title" onDoubleClick={() => { setEditingId(todo.id); setEditTitle(todo.title); }}>{todo.title}</button>}
              {editingId === todo.id ? <button className="icon" onClick={() => saveEdit(todo)} aria-label="Save">✓</button> : <button className="icon" onClick={() => { setEditingId(todo.id); setEditTitle(todo.title); }} aria-label="Edit">Edit</button>}
              <button className="icon delete" onClick={() => removeTodo(todo.id)} aria-label="Delete">×</button>
            </article>
          ))}
          {visibleTodos.length === 0 && <p className="empty">No tasks here.</p>}
        </div>
      </section>
    </main>
  );
}

// 1 2
