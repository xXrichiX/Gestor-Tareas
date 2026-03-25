/** Convierte modelos Prisma (español) al JSON que espera el front (inglés). */
export function usuarioToApi(u) {
  if (!u) return u;
  return {
    id: u.id,
    email: u.correo,
    name: u.nombre,
    role: u.rol,
    ...(u.creadoEn !== undefined && { createdAt: u.creadoEn }),
  };
}

export function tareaToApi(t) {
  if (!t) return t;
  const base = {
    id: t.id,
    title: t.titulo,
    description: t.descripcion,
    status: t.estado,
    dueDate: t.fechaLimite,
    createdAt: t.creadoEn,
    updatedAt: t.actualizadoEn,
    userId: t.usuarioId,
  };
  if (t.usuario) {
    base.user = usuarioToApi(t.usuario);
  }
  return base;
}
