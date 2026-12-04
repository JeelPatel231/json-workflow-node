import z from "zod";
import { workflowSpec } from "./lib/models/workflow";
import workflow from "./workflow.json";
import { WorkflowFactory } from "./lib/workflow_factory";

async function main() {
  const a = workflowSpec.parse(workflow);
  const flowCreator = new WorkflowFactory({});
  const graph = flowCreator.create(a);

  // console.log(graph);

  const response = await graph.invoke({
    input: {
      order: {
        id: "ORD-84920",
        status: "shipped",
      },
    },
  }, {});
  console.log(response);
}

main();
