import { Router } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { prisma } from "@gestion-tareas/db";
import { AppError } from "../lib/errors.js";
import { validateBody } from "../middleware/validate.js";
import { requireAuth } from "../middleware/authJwt.js";
import { usuarioToApi } from "../lib/serialize.js";
import {
  registerSchema,
  loginSchema,
  forgotSchema,
  resetSchema,
} from "../schemas/auth.js";

export const authRouter = Router();

function signToken(userId) {
  const secret = process.env.JWT_SECRET;
  const expiresIn = process.env.JWT_EXPIRES_IN || "1h";
  if (!secret) throw new AppError(500, "JWT_SECRET no configurado", false);
  return jwt.sign({}, secret, { subject: userId, expiresIn });
}

function hashResetToken(plain) {
  return crypto.createHash("sha256").update(plain).digest("hex");
}

authRouter.post("/register", validateBody(registerSchema), async (req, res, next) => {
  try {
    const { email, password, name } = req.body;
    const exists = await prisma.usuario.findUnique({ where: { correo: email } });
    if (exists) throw new AppError(409, "El correo ya está registrado");
    const contrasena = await bcrypt.hash(password, 12);
    const u = await prisma.usuario.create({
      data: {
        correo: email,
        contrasena,
        nombre: name,
        rol: "USER",
      },
      select: { id: true, correo: true, nombre: true, rol: true },
    });
    const user = usuarioToApi(u);
    const token = signToken(user.id);
    res.status(201).json({ user, token });
  } catch (e) {
    next(e);
  }
});

authRouter.post("/login", validateBody(loginSchema), async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const u = await prisma.usuario.findUnique({ where: { correo: email } });
    if (!u) throw new AppError(401, "Credenciales inválidas");
    const ok = await bcrypt.compare(password, u.contrasena);
    if (!ok) throw new AppError(401, "Credenciales inválidas");
    const user = usuarioToApi(u);
    const token = signToken(user.id);
    res.json({ user, token });
  } catch (e) {
    next(e);
  }
});

authRouter.get("/me", requireAuth, (req, res) => {
  res.json({ user: req.user });
});

authRouter.post("/forgot-password", validateBody(forgotSchema), async (req, res, next) => {
  try {
    const { email } = req.body;
    const u = await prisma.usuario.findUnique({ where: { correo: email } });
    if (!u) {
      return res.json({
        message: "Si el correo existe, recibirás instrucciones.",
      });
    }
    const plain = crypto.randomBytes(32).toString("hex");
    const hashed = hashResetToken(plain);
    const expires = new Date(Date.now() + 60 * 60 * 1000);
    await prisma.usuario.update({
      where: { id: u.id },
      data: { tokenRestauracion: hashed, expiraRestauracion: expires },
    });
    const devHint =
      process.env.NODE_ENV !== "production"
        ? { resetTokenDev: plain, expiresAt: expires.toISOString() }
        : {};
    res.json({
      message: "Si el correo existe, recibirás instrucciones.",
      ...devHint,
    });
  } catch (e) {
    next(e);
  }
});

authRouter.post("/reset-password", validateBody(resetSchema), async (req, res, next) => {
  try {
    const { token: plain, password } = req.body;
    const hashed = hashResetToken(plain);
    const u = await prisma.usuario.findFirst({
      where: {
        tokenRestauracion: hashed,
        expiraRestauracion: { gt: new Date() },
      },
    });
    if (!u) throw new AppError(400, "Token inválido o expirado");
    const contrasena = await bcrypt.hash(password, 12);
    await prisma.usuario.update({
      where: { id: u.id },
      data: {
        contrasena,
        tokenRestauracion: null,
        expiraRestauracion: null,
      },
    });
    res.json({ message: "Contraseña actualizada" });
  } catch (e) {
    next(e);
  }
});
