import z from "zod";
import { Transition, transition } from "./transition";
import { printNode } from "../nodes/executable/print";
import { GlobalContext, GlobalContextData } from "./global-context";
import { GenericState, GenericStateData } from "./workflow-state";
import { GraphNode } from "@langchain/langgraph";
import { llmNode } from "../nodes/executable/llm";

export type WorkflowNodeFn = GraphNode<
  typeof GenericState,
  typeof GlobalContext.Node
>;

const startNode = z
  .object({
    id: z.literal("__start__"),
    transitions: z.array(transition),
  })
  .meta({ id: "StartNode" })
  .transform((node) => ({
    ...node,
    type: "marker" as const,
    run: () => ({}),
  }));

const endNode = z
  .object({
    id: z.literal("__end__"),
    transitions: z.array(z.never()).max(0),
  })
  .meta({ id: "EndNode" })
  .transform((node) => ({
    ...node,
    type: "marker" as const,
    run: () => ({}),
  }));

// type to assert that all the nodes have an id and transitions
type BaseNode = {
  id: string;
  transitions: Transition[];
  run: WorkflowNodeFn;
};

const markerNodes = z.discriminatedUnion("id", [startNode, endNode]);

const executableNodes = z.discriminatedUnion("name", [printNode, llmNode]);

// const toolNodes = z.discriminatedUnion("name", []);

const node = z.union([
  ...markerNodes.options,
  ...executableNodes.options,
] satisfies readonly z.ZodType<BaseNode>[]);

export const workflowSpec = z
  .object({
    name: z.string(),
    nodes: z.array(node),
  })
  .meta({ id: "WorkflowSpec" });

export type WorkflowSpec = z.infer<typeof workflowSpec>;
