import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { authForgot } from "../api/client.js";

const schema = z.object({
  email: z.string().email(),
});

export default function ForgotPassword() {
  const [done, setDone] = useState(null);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  async function onSubmit(values) {
    setServerError("");
    try {
      const data = await authForgot(values);
      setDone(data);
    } catch (e) {
      setServerError(e.message);
    }
  }

  return (
    <div className="center-auth card">
      <h1>Recuperar contraseña</h1>
      {!done ? (
        <form className="stack" onSubmit={handleSubmit(onSubmit)}>
          <label>
            Correo
            <input type="email" autoComplete="email" {...register("email")} />
          </label>
          {errors.email && <p className="error">{errors.email.message}</p>}
          {serverError && <p className="error">{serverError}</p>}
          <button type="submit" className="btn" disabled={isSubmitting}>
            Enviar enlace
          </button>
        </form>
      ) : (
        <div className="stack">
          <p>{done.message}</p>
          {done.resetTokenDev && (
            <div className="card" style={{ background: "var(--surface2)" }}>
              <p className="hint" style={{ margin: 0 }}>
                Modo desarrollo: usa este token en &quot;Restablecer&quot; junto con una contraseña nueva.
              </p>
              <code style={{ wordBreak: "break-all", fontSize: "0.8rem" }}>{done.resetTokenDev}</code>
              {done.expiresAt && (
                <p className="hint" style={{ margin: 0 }}>
                  Expira: {new Date(done.expiresAt).toLocaleString()}
                </p>
              )}
            </div>
          )}
        </div>
      )}
      <p className="hint">
        <Link to="/login">Volver al login</Link>
      </p>
    </div>
  );
}
