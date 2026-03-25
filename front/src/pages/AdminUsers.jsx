import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { listUsers, updateUser, deleteUser } from "../api/client.js";

export default function AdminUsers() {
  const { token, user: current } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const data = await listUsers(token);
      setUsers(data.users || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [token]);

  async function toggleRole(u) {
    const next = u.role === "ADMIN" ? "USER" : "ADMIN";
    if (u.id === current?.id && next === "USER") {
      setError("No puedes quitarte el rol ADMIN desde aquí.");
      return;
    }
    setError("");
    try {
      await updateUser(token, u.id, { role: next });
      await load();
    } catch (e) {
      setError(e.message);
    }
  }

  async function remove(u) {
    if (!window.confirm(`¿Eliminar a ${u.email}? Se borrarán sus tareas.`)) return;
    setError("");
    try {
      await deleteUser(token, u.id);
      await load();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <div className="card">
      <h1>Administración de usuarios</h1>
      <p className="hint">
        El listado valida el token contra el servicio de autenticación (multiservicio) antes de leer la base de datos.
      </p>
      {error && <p className="error">{error}</p>}
      <button type="button" className="btn secondary" style={{ marginBottom: "1rem" }} onClick={load} disabled={loading}>
        Actualizar
      </button>
      {loading ? (
        <p className="muted">Cargando…</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Correo</th>
                <th>Rol</th>
                <th>Tareas</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>
                    <span className="badge">{u.role}</span>
                  </td>
                  <td>{u.taskCount}</td>
                  <td>
                    <div className="task-actions">
                      <button type="button" className="btn secondary" onClick={() => toggleRole(u)}>
                        Cambiar rol
                      </button>
                      <button
                        type="button"
                        className="btn danger"
                        disabled={u.id === current?.id}
                        onClick={() => remove(u)}
                      >
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
