import { Router } from "express";
import { prisma } from "@gestion-tareas/db";
import { AppError } from "../lib/errors.js";
import { requireUser, requireAdmin } from "../middleware/requireUser.js";
import { validateBody } from "../middleware/validate.js";
import { updateUserSchema } from "../schemas/task.js";
import { fetchUserFromAuthService } from "../lib/authClient.js";
import { usuarioToApi } from "../lib/serialize.js";

export const usersRouter = Router();

usersRouter.use(requireUser, requireAdmin);

usersRouter.get("/", async (req, res, next) => {
  try {
    const token = req.headers.authorization?.slice(7);
    if (token) {
      await fetchUserFromAuthService(token);
    }
    const rows = await prisma.usuario.findMany({
      orderBy: { creadoEn: "desc" },
      select: {
        id: true,
        correo: true,
        nombre: true,
        rol: true,
        creadoEn: true,
        _count: { select: { tareas: true } },
      },
    });
    res.json({
      users: rows.map(({ _count, ...u }) => ({
        ...usuarioToApi(u),
        taskCount: _count.tareas,
      })),
    });
  } catch (e) {
    next(e);
  }
});

usersRouter.patch("/:id", validateBody(updateUserSchema), async (req, res, next) => {
  try {
    const { id } = req.params;
    if (id === req.user.id && req.body.role === "USER" && req.user.role === "ADMIN") {
      throw new AppError(400, "No puedes cambiar tu propio rol a USER");
    }
    const exists = await prisma.usuario.findUnique({ where: { id } });
    if (!exists) throw new AppError(404, "Usuario no encontrado");
    const u = await prisma.usuario.update({
      where: { id },
      data: {
        ...(req.body.name !== undefined && { nombre: req.body.name }),
        ...(req.body.role !== undefined && { rol: req.body.role }),
      },
      select: { id: true, correo: true, nombre: true, rol: true, creadoEn: true },
    });
    res.json({
      user: { ...usuarioToApi(u), createdAt: u.creadoEn },
    });
  } catch (e) {
    next(e);
  }
});

usersRouter.delete("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    if (id === req.user.id) {
      throw new AppError(400, "No puedes eliminar tu propia cuenta");
    }
    const exists = await prisma.usuario.findUnique({ where: { id } });
    if (!exists) throw new AppError(404, "Usuario no encontrado");
    await prisma.usuario.delete({ where: { id } });
    res.status(204).send();
  } catch (e) {
    next(e);
  }
});
