import { useEffect, useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "../context/AuthContext.jsx";
import { listTasks, createTask, updateTask, deleteTask } from "../api/client.js";

const taskSchema = z.object({
  title: z.string().min(1, "Título requerido"),
  description: z.string().optional(),
  status: z.enum(["TODO", "DOING", "DONE"]).optional(),
  dueDate: z.string().optional(),
});

function badgeClass(status) {
  if (status === "DONE") return "badge done";
  if (status === "DOING") return "badge doing";
  return "badge todo";
}

export default function Tasks() {
  const { token, isAdmin } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("ALL");

  const filtered = useMemo(() => {
    if (filter === "ALL") return tasks;
    return tasks.filter((t) => t.status === filter);
  }, [tasks, filter]);

  async function load() {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const data = await listTasks(token);
      setTasks(data.tasks || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [token]);

  const form = useForm({
    resolver: zodResolver(taskSchema),
    defaultValues: { title: "", description: "", status: "TODO", dueDate: "" },
  });

  async function onCreate(values) {
    setError("");
    try {
      const body = {
        title: values.title,
        description: values.description || undefined,
        status: values.status,
        dueDate: values.dueDate ? new Date(values.dueDate).toISOString() : undefined,
      };
      await createTask(token, body);
      form.reset({ title: "", description: "", status: "TODO", dueDate: "" });
      await load();
    } catch (e) {
      setError(e.message);
    }
  }

  async function onStatusChange(task, status) {
    setError("");
    try {
      await updateTask(token, task.id, { status });
      await load();
    } catch (e) {
      setError(e.message);
    }
  }

  async function onDelete(task) {
    if (!window.confirm("¿Eliminar esta tarea?")) return;
    setError("");
    try {
      await deleteTask(token, task.id);
      await load();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <>
      {token && (
        <>
          <div className="card">
            <h1>Mis tareas</h1>
            <p className="hint">
              {isAdmin
                ? "Como ADMIN ves todas las tareas del sistema."
                : "Solo ves tus propias tareas."}
            </p>
            {error && <p className="error">{error}</p>}
            <div className="filters row">
              <label style={{ flex: "0 0 auto" }}>
                Filtrar
                <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                  <option value="ALL">Todas</option>
                  <option value="TODO">Por hacer</option>
                  <option value="DOING">En progreso</option>
                  <option value="DONE">Hechas</option>
                </select>
              </label>
              <button type="button" className="btn secondary" onClick={load} disabled={loading}>
                Actualizar
              </button>
            </div>
          </div>

          <div className="card">
            <h2>Nueva tarea</h2>
            <form className="stack" onSubmit={form.handleSubmit(onCreate)}>
              <div className="row">
                <label>
                  Título
                  <input {...form.register("title")} />
                </label>
                <label>
                  Estado
                  <select {...form.register("status")}>
                    <option value="TODO">Por hacer</option>
                    <option value="DOING">En progreso</option>
                    <option value="DONE">Hecha</option>
                  </select>
                </label>
                <label>
                  Fecha límite
                  <input type="datetime-local" {...form.register("dueDate")} />
                </label>
              </div>
              <label>
                Descripción
                <textarea {...form.register("description")} />
              </label>
              {form.formState.errors.title && (
                <p className="error">{form.formState.errors.title.message}</p>
              )}
              <button type="submit" className="btn">
                Crear
              </button>
            </form>
          </div>

          <div className="card">
            <h2>Listado</h2>
            {loading ? (
              <p className="muted">Cargando…</p>
            ) : filtered.length === 0 ? (
              <p className="muted">No hay tareas con este filtro.</p>
            ) : (
              <div className="task-grid">
                {filtered.map((task) => (
                  <div key={task.id} className="task-item">
                    <div style={{ display: "flex", justifyContent: "space-between", gap: "0.5rem" }}>
                      <strong>{task.title}</strong>
                      <span className={badgeClass(task.status)}>{task.status}</span>
                    </div>
                    {task.description && <p className="muted" style={{ margin: 0 }}>{task.description}</p>}
                    <div className="task-meta">
                      {isAdmin && task.user && (
                        <span>
                          Alumno: {task.user.name} ({task.user.email})
                        </span>
                      )}
                      {task.dueDate && (
                        <span>Límite: {new Date(task.dueDate).toLocaleString()}</span>
                      )}
                    </div>
                    <div className="task-actions">
                      {["TODO", "DOING", "DONE"].map((s) => (
                        <button
                          key={s}
                          type="button"
                          className="btn secondary"
                          disabled={task.status === s}
                          onClick={() => onStatusChange(task, s)}
                        >
                          {s}
                        </button>
                      ))}
                      <button type="button" className="btn danger" onClick={() => onDelete(task)}>
                        Eliminar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </>
  );
}
