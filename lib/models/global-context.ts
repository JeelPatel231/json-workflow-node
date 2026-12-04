import { Annotation, LangGraphRunnableConfig } from "@langchain/langgraph";

export const GlobalContext = Annotation.Root({
  // userId: Annotation<string>(),
  // dbConnection: Annotation<{ query: (sql: string) => Promise<unknown> }>(),
  // isDebug: Annotation<boolean>(),
});

export type GlobalContextData = typeof GlobalContext.State
