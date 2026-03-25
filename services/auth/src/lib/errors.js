export class AppError extends Error {
  constructor(statusCode, message, isPublic = true) {
    super(message);
    this.statusCode = statusCode;
    this.isPublic = isPublic;
  }
}

export function errorHandler(err, _req, res, _next) {
  const status = err.statusCode ?? 500;
  const isProd = process.env.NODE_ENV === "production";
  const body = {
    error: err.isPublic !== false ? err.message : "Error interno del servidor",
  };
  if (!isProd && err.stack) {
    body.stack = err.stack;
  }
  res.status(status).json(body);
}
