import { Router } from "express";
import { prisma } from "@gestion-tareas/db";
import { AppError } from "../lib/errors.js";
import { requireUser, requireAdmin } from "../middleware/requireUser.js";
import { validateBody } from "../middleware/validate.js";
import { createTaskSchema, updateTaskSchema } from "../schemas/task.js";
import { tareaToApi } from "../lib/serialize.js";

export const tasksRouter = Router();

tasksRouter.use(requireUser);

tasksRouter.get("/", async (req, res, next) => {
  try {
    const where = req.user.role === "ADMIN" ? {} : { usuarioId: req.user.id };
    const rows = await prisma.tarea.findMany({
      where,
      orderBy: { actualizadoEn: "desc" },
      include: {
        usuario: { select: { id: true, correo: true, nombre: true } },
      },
    });
    res.json({ tasks: rows.map(tareaToApi) });
  } catch (e) {
    next(e);
  }
});

tasksRouter.post("/", validateBody(createTaskSchema), async (req, res, next) => {
  try {
    const { title, description, status, dueDate } = req.body;
    const row = await prisma.tarea.create({
      data: {
        titulo: title,
        descripcion: description ?? null,
        estado: status ?? "TODO",
        fechaLimite: dueDate ? new Date(dueDate) : null,
        usuarioId: req.user.id,
      },
      include: {
        usuario: { select: { id: true, correo: true, nombre: true } },
      },
    });
    res.status(201).json({ task: tareaToApi(row) });
  } catch (e) {
    next(e);
  }
});

tasksRouter.get("/admin/by-user/:userId", requireAdmin, async (req, res, next) => {
  try {
    const rows = await prisma.tarea.findMany({
      where: { usuarioId: req.params.userId },
      orderBy: { actualizadoEn: "desc" },
      include: { usuario: { select: { id: true, correo: true, nombre: true } } },
    });
    res.json({ tasks: rows.map(tareaToApi) });
  } catch (e) {
    next(e);
  }
});

tasksRouter.get("/:id", async (req, res, next) => {
  try {
    const row = await prisma.tarea.findUnique({
      where: { id: req.params.id },
      include: { usuario: { select: { id: true, correo: true, nombre: true } } },
    });
    if (!row) throw new AppError(404, "Tarea no encontrada");
    if (req.user.role !== "ADMIN" && row.usuarioId !== req.user.id) {
      throw new AppError(403, "No autorizado");
    }
    res.json({ task: tareaToApi(row) });
  } catch (e) {
    next(e);
  }
});

tasksRouter.patch("/:id", validateBody(updateTaskSchema), async (req, res, next) => {
  try {
    const existing = await prisma.tarea.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new AppError(404, "Tarea no encontrada");
    if (req.user.role !== "ADMIN" && existing.usuarioId !== req.user.id) {
      throw new AppError(403, "No autorizado");
    }
    const { title, description, status, dueDate } = req.body;
    const row = await prisma.tarea.update({
      where: { id: req.params.id },
      data: {
        ...(title !== undefined && { titulo: title }),
        ...(description !== undefined && { descripcion: description }),
        ...(status !== undefined && { estado: status }),
        ...(dueDate !== undefined && {
          fechaLimite: dueDate === null ? null : new Date(dueDate),
        }),
      },
      include: { usuario: { select: { id: true, correo: true, nombre: true } } },
    });
    res.json({ task: tareaToApi(row) });
  } catch (e) {
    next(e);
  }
});

tasksRouter.delete("/:id", async (req, res, next) => {
  try {
    const existing = await prisma.tarea.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new AppError(404, "Tarea no encontrada");
    if (req.user.role !== "ADMIN" && existing.usuarioId !== req.user.id) {
      throw new AppError(403, "No autorizado");
    }
    await prisma.tarea.delete({ where: { id: req.params.id } });
    res.status(204).send();
  } catch (e) {
    next(e);
  }
});
