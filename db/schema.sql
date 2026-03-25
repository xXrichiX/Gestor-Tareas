-- Ejecutar una sola vez en MySQL sobre la base de datos `gestion_tareas`
-- (Workbench, línea de comandos, etc.). Crea las tablas que usa la aplicación.

-- Tabla de usuarios (registro, login, roles, recuperación de contraseña)
CREATE TABLE `users` (
    `id` VARCHAR(191) NOT NULL,
    `correo` VARCHAR(191) NOT NULL,
    `hash_contrasena` VARCHAR(255) NOT NULL,
    `nombre` VARCHAR(255) NOT NULL,
    `rol` ENUM('USER', 'ADMIN') NOT NULL DEFAULT 'USER',
    `token_restauracion` VARCHAR(255) NULL,
    `expira_restauracion` DATETIME(3) NULL,
    `creado_en` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    UNIQUE INDEX `users_correo_key`(`correo`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Tabla de tareas (cada fila pertenece a un usuario)
CREATE TABLE `tasks` (
    `id` VARCHAR(191) NOT NULL,
    `usuario_id` VARCHAR(191) NOT NULL,
    `titulo` VARCHAR(500) NOT NULL,
    `descripcion` TEXT NULL,
    `estado` ENUM('TODO', 'DOING', 'DONE') NOT NULL DEFAULT 'TODO',
    `fecha_limite` DATETIME(3) NULL,
    `creado_en` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `actualizado_en` DATETIME(3) NOT NULL,
    INDEX `tasks_usuario_id_idx`(`usuario_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Relación: al borrar un usuario, se borran sus tareas
ALTER TABLE `tasks` ADD CONSTRAINT `tasks_usuario_id_fkey` FOREIGN KEY (`usuario_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
