import z from "zod";
import { celString } from "../../models/cel";
import { transition } from "../../models/transition";
import { WorkflowNodeFn } from "../../models/workflow";
import { OpenAiChatService } from "../../services/chat-service/chat-service";
import { ensureString } from "../../types";
import { ChatMessage } from "../../services/chat-service/base";

export const llmNode = z
  .object({
    id: z.uuidv4(),
    name: z.literal("print"),
    input: celString,
    config: z.object({
      instructions: z.string().optional(),
      model: z.string().nonempty().nonoptional(),
      temperature: z.number().optional().default(0.4),
      reasoning_effort: z.literal("medium").optional().default("medium"),
      api_key: celString,
      base_url: z.httpUrl(),
    }),
    transitions: z.array(transition),
  })
  .transform((node) => ({
    ...node,
    type: "executable" as const,
    run: (async (state, ctx) => {
      const oaiChatService = new OpenAiChatService(
        node.config.model,
        node.config.temperature,
        node.config.reasoning_effort,
        node.config.api_key(state),
        node.config.base_url,
      );

      let messages: ChatMessage[] = [];
      if (node.config.instructions) {
        messages.push({
          type: "developer",
          text: node.config.instructions,
        });
      }

      const response = await oaiChatService.sendMessage([
        ...messages,
        { type: "user", text: ensureString(node.input(state)) },
      ]);

      return {
        nodes: {
          [node.id]: response,
        },
      };
    }) satisfies WorkflowNodeFn,
  }));
