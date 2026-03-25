import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { authReset } from "../api/client.js";

const schema = z
  .object({
    token: z.string().min(10, "Pega el token recibido"),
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

export default function ResetPassword() {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState("");
  const [ok, setOk] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  async function onSubmit(values) {
    setServerError("");
    try {
      await authReset({ token: values.token, password: values.password });
      setOk(true);
      setTimeout(() => navigate("/login"), 1500);
    } catch (e) {
      setServerError(e.message);
    }
  }

  return (
    <div className="center-auth card">
      <h1>Restablecer contraseña</h1>
      {ok ? (
        <p>Contraseña actualizada. Redirigiendo al login…</p>
      ) : (
        <form className="stack" onSubmit={handleSubmit(onSubmit)}>
          <label>
            Token
            <textarea {...register("token")} placeholder="Token del correo o dev" rows={3} />
          </label>
          {errors.token && <p className="error">{errors.token.message}</p>}
          <label>
            Nueva contraseña
            <input type="password" autoComplete="new-password" {...register("password")} />
          </label>
          {errors.password && <p className="error">{errors.password.message}</p>}
          <label>
            Confirmar
            <input type="password" autoComplete="new-password" {...register("confirm")} />
          </label>
          {errors.confirm && <p className="error">{errors.confirm.message}</p>}
          {serverError && <p className="error">{serverError}</p>}
          <button type="submit" className="btn" disabled={isSubmitting}>
            Guardar
          </button>
        </form>
      )}
      <p className="hint">
        <Link to="/login">Volver al login</Link>
      </p>
    </div>
  );
}
