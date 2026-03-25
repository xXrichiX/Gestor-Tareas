export function usuarioToApi(u) {
  if (!u) return u;
  return {
    id: u.id,
    email: u.correo,
    name: u.nombre,
    role: u.rol,
  };
}
