import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { authLogin } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1, "Requerido"),
});

export default function Login() {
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
      const data = await authLogin(values);
      setSession(data.token, data.user);
      navigate("/", { replace: true });
    } catch (e) {
      setServerError(e.message);
    }
  }

  return (
    <div className="center-auth card">
      <h1>Iniciar sesión</h1>
      <form className="stack" onSubmit={handleSubmit(onSubmit)}>
        <label>
          Correo
          <input type="email" autoComplete="email" {...register("email")} />
        </label>
        {errors.email && <p className="error">{errors.email.message}</p>}
        <label>
          Contraseña
          <input type="password" autoComplete="current-password" {...register("password")} />
        </label>
        {errors.password && <p className="error">{errors.password.message}</p>}
        {serverError && <p className="error">{serverError}</p>}
        <button type="submit" className="btn" disabled={isSubmitting}>
          Entrar
        </button>
      </form>
      <p className="hint">
        <Link to="/registro">Crear cuenta</Link> · <Link to="/recuperar">Olvidé mi contraseña</Link>
      </p>
    </div>
  );
}
