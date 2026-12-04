import { parse } from "@marcbachmann/cel-js";
import z from "zod";

export const celString = z
  .string()
  .transform((expr, ctx) => {
    try {
      return parse(expr);
    } catch (err) {
      ctx.addIssue({
        code: "custom",
        message: `Invalid CEL expression: ${err instanceof Error ? err.message : String(err)}`,
      });
      return z.NEVER;
    }
  })
  .meta({ id: "CelExprString" });
