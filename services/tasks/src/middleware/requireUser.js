import { AppError } from "../lib/errors.js";
import { fetchUserFromAuthService } from "../lib/authClient.js";

export async function requireUser(req, _res, next) {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) {
      throw new AppError(401, "Token requerido");
    }
    const token = header.slice(7);
    req.user = await fetchUserFromAuthService(token);
    next();
  } catch (e) {
    next(e);
  }
}

export function requireAdmin(req, _res, next) {
  if (req.user?.role !== "ADMIN") {
    return next(new AppError(403, "Requiere rol ADMIN"));
  }
  next();
}
