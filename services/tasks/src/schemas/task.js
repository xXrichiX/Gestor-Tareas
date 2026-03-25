import { z } from "zod";

export const createTaskSchema = z.object({
  title: z.string().min(1).max(500),
  description: z.string().max(10000).optional().nullable(),
  status: z.enum(["TODO", "DOING", "DONE"]).optional(),
  dueDate: z.union([z.string().datetime(), z.null()]).optional(),
});

export const updateTaskSchema = z.object({
  title: z.string().min(1).max(500).optional(),
  description: z.string().max(10000).optional().nullable(),
  status: z.enum(["TODO", "DOING", "DONE"]).optional(),
  dueDate: z.union([z.string().datetime(), z.null()]).optional(),
});

export const updateUserSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  role: z.enum(["USER", "ADMIN"]).optional(),
});
