import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  const correo = process.env.SEED_ADMIN_EMAIL?.trim();
  const passwordPlano = process.env.SEED_ADMIN_PASSWORD;
  const nombre = process.env.SEED_ADMIN_NAME?.trim() || "Administrador";

  if (!correo || !passwordPlano) {
    console.error(
      "Seed: define en .env (raíz del repo) SEED_ADMIN_EMAIL y SEED_ADMIN_PASSWORD antes de npm run db:seed.\n" +
        "Ejemplo: SEED_ADMIN_EMAIL=admin@tu-dominio.com y una contraseña fuerte (mín. 10 caracteres)."
    );
    process.exit(1);
  }
  if (passwordPlano.length < 10) {
    console.error("Seed: SEED_ADMIN_PASSWORD debe tener al menos 10 caracteres.");
    process.exit(1);
  }

  const existing = await prisma.usuario.findUnique({ where: { correo } });
  if (existing) {
    console.log("Seed: ya existe un usuario con ese correo, no se creó nada.");
    return;
  }

  const contrasena = await bcrypt.hash(passwordPlano, 12);
  await prisma.usuario.create({
    data: {
      correo,
      nombre,
      contrasena,
      rol: "ADMIN",
    },
  });
  console.log(`Seed: usuario ADMIN creado para ${correo} (no se muestra la contraseña).`);
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
