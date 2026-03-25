import { AppError } from "./errors.js";

const AUTH_URL = process.env.AUTH_SERVICE_URL || "http://localhost:4001";

/**
 * Multiservicio: validación del JWT contra el servicio de autenticación.
 */
export async function fetchUserFromAuthService(token) {
  const res = await fetch(`${AUTH_URL}/auth/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
    },
  });
  if (res.status === 401) {
    throw new AppError(401, "Token inválido o expirado");
  }
  if (!res.ok) {
    throw new AppError(502, "Servicio de autenticación no disponible", false);
  }
  const data = await res.json();
  return data.user;
}
