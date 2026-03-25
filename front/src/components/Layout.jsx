import { Outlet, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Layout() {
  const { user, logout, isAdmin, token } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="layout">
      <header className="topbar">
        <Link to="/" className="brand">
          Gestión de tareas
        </Link>
        <div className="nav-actions">
          {token && user && (
            <>
              <span className="muted">
                {user.name} · {user.role}
              </span>
              {isAdmin && (
                <Link to="/admin/usuarios" className="btn secondary">
                  Usuarios
                </Link>
              )}
              <button
                type="button"
                className="btn secondary"
                onClick={() => {
                  logout();
                  navigate("/login");
                }}
              >
                Salir
              </button>
            </>
          )}
        </div>
      </header>
      <Outlet />
    </div>
  );
}
