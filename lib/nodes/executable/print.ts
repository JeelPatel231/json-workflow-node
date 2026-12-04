import z from "zod";
import { celString } from "../../models/cel";
import { transition } from "../../models/transition";
import { WorkflowNodeFn } from "../../models/workflow";

const color = z.string().regex(/^#[0-9a-fA-F]{6}$/, {
  message:
    "Invalid color format. Must be a 7-character hex code (e.g., #RRGGBB).",
});

export const printNode = z
  .object({
    id: z.uuidv4(),
    name: z.literal("print"),
    input: celString,
    config: z.object({
      color: color,
    }),
    transitions: z.array(transition),
  })
  .transform((node) => ({
    ...node,
    type: "executable" as const,
    run: ((state, ctx) => {
      console.log(`[${node.config.color}] ${node.input(state)}`);
      return {};
    }) satisfies WorkflowNodeFn,
  }));
