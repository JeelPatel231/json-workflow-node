import OpenAI from "openai";
import { AssistantMessage, ChatMessage, ChatService, ToolCall } from "./base";
import { assertNever } from "../../types";
import {
  ChatCompletionMessageParam,
  ChatCompletionDeveloperMessageParam,
  ChatCompletionSystemMessageParam,
  ChatCompletionUserMessageParam,
  ChatCompletionAssistantMessageParam,
  ChatCompletionToolMessageParam,
  ReasoningEffort,
} from "openai/resources";

class ApplicationMessagesToOpenAiTransformer {
  transform(message: ChatMessage): ChatCompletionMessageParam {
    if (message.type == "user") {
      return {
        role: "user",
        content: message.text,
      } satisfies ChatCompletionUserMessageParam;
    }

    if (message.type == "developer") {
      return {
        role: "developer",
        content: message.text,
      } satisfies ChatCompletionDeveloperMessageParam;
    }

    if (message.type == "system") {
      return {
        role: "system",
        content: message.text,
      } satisfies ChatCompletionSystemMessageParam;
    }

    if (message.type == "assistant") {
      return {
        role: "assistant",
        content: message.text,
        tool_calls: message.tools.map((x) => ({
          id: x.tool_id,
          type: "function",
          function: {
            name: x.name,
            arguments: JSON.stringify(x.args),
          },
        })),
      } satisfies ChatCompletionAssistantMessageParam;
    }

    if (message.type == "tool_response") {
      return {
        role: "tool",
        tool_call_id: message.tool_id,
        content: message.response,
      } satisfies ChatCompletionToolMessageParam;
    }

    assertNever(message);
  }
}

export class OpenAiChatService implements ChatService {
  private transformer = new ApplicationMessagesToOpenAiTransformer();
  private openai: OpenAI;

  constructor(
    private readonly model: string,
    private readonly temperature: number = 0.3,
    private readonly reasoning_effort: ReasoningEffort = "medium",
    private readonly apiKey: string,
    private readonly baseUrl?: string,
  ) {
    this.openai = new OpenAI({
      baseURL: this.baseUrl,
      apiKey: this.apiKey,
    });
  }

  async sendMessage(messages: ChatMessage[]): Promise<AssistantMessage> {
    const response = await this.openai.chat.completions.create({
      model: this.model,
      temperature: this.temperature,
      reasoning_effort: this.reasoning_effort,
      messages: messages.map((msg) => this.transformer.transform(msg)),
    });

    const choices = response.choices;
    const finalText: string = choices
      .map((x) => x.message.content ?? "")
      .filter(Boolean)
      .join("\n");

    const allTools: ToolCall[] = choices
      .flatMap((x) => x.message.tool_calls ?? [])
      .filter((x) => x.type == "function")
      .map((x) => ({
        tool_id: x.id,
        name: x.function.name,
        args: JSON.parse(x.function.arguments),
      }));

    return {
      type: "assistant",
      tools: allTools,
      text: finalText,
    };
  }
}
