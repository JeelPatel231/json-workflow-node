import { workflowSpec } from "./lib/models/workflow";
import workflow from "./workflow.json";
import { WorkflowFactory } from "./lib/workflow_factory";
import process from "node:process";
import { ensureString } from "./lib/types";

async function main() {
  const a = workflowSpec.parse(workflow);
  const flowCreator = new WorkflowFactory();
  const graph = flowCreator.create(a);

  const response = await graph.invoke(
    {
      input: {
        text: "Lorem Ipsum Dolor Sit Amet!",
      },
      env: {
        openrouter_api_key: ensureString(process.env.OPENROUTER_API_KEY),
      },
    },
    {},
  );
  console.log(response);
}

main();
