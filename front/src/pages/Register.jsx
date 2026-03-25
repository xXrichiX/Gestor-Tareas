import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { authRegister } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";

const schema = z
  .object({
    name: z.string().min(1, "Requerido"),
    email: z.string().email(),
    password: z
      .string()
      .min(8, "Mínimo 8 caracteres")
      .regex(/[A-Z]/, "Una mayúscula")
      .regex(/[a-z]/, "Una minúscula")
      .regex(/[0-9]/, "Un número"),
    confirm: z.string(),
  })
  .refine((d) => d.password === d.confirm, {
    message: "Las contraseñas no coinciden",
    path: ["confirm"],
  });

export default function Register() {
  const navigate = useNavigate();
  const { setSession, token } = useAuth();
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  if (token) {
    navigate("/", { replace: true });
    return null;
  }

  async function onSubmit(values) {
    setServerError("");
    try {
      const { name, email, password } = values;
      const data = await authRegister({ name, email, password });
      setSession(data.token, data.user);
      navigate("/", { replace: true });
    } catch (e) {
      setServerError(e.message);
    }
  }

  return (
    <div className="center-auth card">
      <h1>Registro</h1>
      <form className="stack" onSubmit={handleSubmit(onSubmit)}>
        <label>
          Nombre
          <input {...register("name")} />
        </label>
        {errors.name && <p className="error">{errors.name.message}</p>}
        <label>
          Correo
          <input type="email" autoComplete="email" {...register("email")} />
        </label>
        {errors.email && <p className="error">{errors.email.message}</p>}
        <label>
          Contraseña
          <input type="password" autoComplete="new-password" {...register("password")} />
        </label>
        {errors.password && <p className="error">{errors.password.message}</p>}
        <label>
          Confirmar contraseña
          <input type="password" autoComplete="new-password" {...register("confirm")} />
        </label>
        {errors.confirm && <p className="error">{errors.confirm.message}</p>}
        {serverError && <p className="error">{serverError}</p>}
        <button type="submit" className="btn" disabled={isSubmitting}>
          Registrarme
        </button>
      </form>
      <p className="hint">
        ¿Ya tienes cuenta? <Link to="/login">Entrar</Link>
      </p>
    </div>
  );
}
