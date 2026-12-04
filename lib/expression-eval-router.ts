import z from "zod";
import { Transition } from "./models/transition";
import { GenericStateData } from "./models/workflow-state";

export const expressionEvalRouter =
  (transitions: Transition[]) => (state: GenericStateData) =>
    transitions
      .filter((t) => z.boolean().parse(t.condition(state)).valueOf())
      .map((x) => x.destination);
