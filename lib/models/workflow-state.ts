import { Annotation } from "@langchain/langgraph";


export const GenericState = Annotation.Root({
  input: Annotation<Record<string, unknown>>({
    value: (current, update) => ({ ...current, ...update }),
    default: () => ({}),
  }),

  env: Annotation<Record<string, string>>({
    value: (current, update) => ({ ...current, ...update }),
    default: () => ({}),
  }),

  nodes: Annotation<Record<string, unknown>>({
    value: (current, update) => ({ ...current, ...update }),
    default: () => ({}),
  }),
});

export type GenericStateData = typeof GenericState.State
