import z from "zod";
import { celString } from "./cel";

export const transition = z
  .object({
    condition: celString,
    destination: z.string(),
  })
  .meta({ id: "Transition" });

export type Transition = z.infer<typeof transition>;
