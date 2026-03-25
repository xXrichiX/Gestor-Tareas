const AUTH = import.meta.env.VITE_AUTH_URL || "http://localhost:4001";
const TASKS = import.meta.env.VITE_TASKS_URL || "http://localhost:4002";

async function parse(res) {
  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { raw: text };
  }
  if (!res.ok) {
    const msg = data?.error || data?.message || res.statusText || "Error de red";
    throw new Error(msg);
  }
  return data;
}

export async function authRegister(body) {
  const res = await fetch(`${AUTH}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return parse(res);
}

export async function authLogin(body) {
  const res = await fetch(`${AUTH}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return parse(res);
}

export async function authForgot(body) {
  const res = await fetch(`${AUTH}/auth/forgot-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return parse(res);
}

export async function authReset(body) {
  const res = await fetch(`${AUTH}/auth/reset-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return parse(res);
}

export async function authMe(token) {
  const res = await fetch(`${AUTH}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return parse(res);
}

function tasksFetch(path, token, options = {}) {
  return fetch(`${TASKS}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });
}

export async function listTasks(token) {
  const res = await tasksFetch("/api/tasks", token);
  return parse(res);
}

export async function createTask(token, body) {
  const res = await tasksFetch("/api/tasks", token, {
    method: "POST",
    body: JSON.stringify(body),
  });
  return parse(res);
}

export async function updateTask(token, id, body) {
  const res = await tasksFetch(`/api/tasks/${id}`, token, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
  return parse(res);
}

export async function deleteTask(token, id) {
  const res = await tasksFetch(`/api/tasks/${id}`, token, { method: "DELETE" });
  if (res.status === 204) return null;
  return parse(res);
}

export async function listUsers(token) {
  const res = await tasksFetch("/api/users", token);
  return parse(res);
}

export async function updateUser(token, id, body) {
  const res = await tasksFetch(`/api/users/${id}`, token, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
  return parse(res);
}

export async function deleteUser(token, id) {
  const res = await tasksFetch(`/api/users/${id}`, token, { method: "DELETE" });
  if (res.status === 204) return null;
  return parse(res);
}
