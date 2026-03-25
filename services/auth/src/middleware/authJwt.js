import jwt from "jsonwebtoken";
import { AppError } from "../lib/errors.js";
import { prisma } from "@gestion-tareas/db";
import { usuarioToApi } from "../lib/serialize.js";

export async function requireAuth(req, _res, next) {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) {
      throw new AppError(401, "Token requerido");
    }
    const token = header.slice(7);
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new AppError(500, "JWT_SECRET no configurado", false);
    const payload = jwt.verify(token, secret);
    const userId = payload.sub;
    const u = await prisma.usuario.findUnique({
      where: { id: userId },
      select: { id: true, correo: true, nombre: true, rol: true },
    });
    if (!u) throw new AppError(401, "Usuario no encontrado");
    req.user = usuarioToApi(u);
    next();
  } catch (e) {
    if (e.name === "JsonWebTokenError" || e.name === "TokenExpiredError") {
      return next(new AppError(401, "Token inválido o expirado"));
    }
    next(e);
  }
}
