import { END, START, StateGraph } from "@langchain/langgraph";
import { GlobalContext, GlobalContextData } from "./models/global-context";
import { WorkflowSpec } from "./models/workflow";
import { GenericState } from "./models/workflow-state";
import { expressionEvalRouter } from "./expression-eval-router";

export class WorkflowFactory {
  constructor() {}

  create(spec: WorkflowSpec) {
    // const workflow = new StateGraph(GenericState);

    const workflow = new StateGraph<
      typeof GenericState.spec,
      typeof GenericState.State,
      typeof GenericState.Update,
      string,
      typeof GenericState.spec,
      typeof GenericState.spec,
      typeof GlobalContext.spec
    >(GenericState, GlobalContext);

    for (const node of spec.nodes) {
      const ends = node.transitions.map((x) => x.destination);

      if (node.type != "marker") {
        // TODO: marker nodes are reserved. cannot add them
        workflow.addNode(node.id, node.run, { ends });
      }

      if (node.transitions.length != 0) {
        workflow.addConditionalEdges({
          source: node.id,
          path: expressionEvalRouter(node.transitions),
        });
      }
    }
    return workflow.compile();
  }
}
