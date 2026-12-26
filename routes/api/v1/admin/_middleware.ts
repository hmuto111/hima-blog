import { defineMiddleware } from "void";
import { requireAuth } from "void/auth";

export default defineMiddleware(async (c, next) => {
  requireAuth(c);
  await next();
});
