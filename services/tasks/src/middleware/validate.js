import { ZodError } from "zod";
import { AppError } from "../lib/errors.js";

export function validateBody(schema) {
  return (req, _res, next) => {
    try {
      req.body = schema.parse(req.body ?? {});
      next();
    } catch (e) {
      if (e instanceof ZodError) {
        return next(
          new AppError(
            400,
            e.errors.map((x) => `${x.path.join(".")}: ${x.message}`).join("; ")
          )
        );
      }
      next(e);
    }
  };
}
