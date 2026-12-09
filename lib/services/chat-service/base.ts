export interface UserMessage {
  type: "user";
  text: string;
}

export interface DeveloperMessage {
  type: "developer";
  text: string;
}

export interface SystemMessage {
  type: "system";
  text: string;
}

export interface ToolCall {
  tool_id: string;
  name: string;
  args: Record<string, unknown>;
}

export interface AssistantMessage {
  type: "assistant";
  text?: string;
  tools: ToolCall[];
}

export interface ToolResponse {
  type: "tool_response";
  tool_id: string;
  response: string;
}

export type ChatMessage =
  | UserMessage
  | AssistantMessage
  | SystemMessage
  | DeveloperMessage
  | ToolResponse;

export interface ChatService {
  sendMessage(messages: ChatMessage[]): Promise<AssistantMessage>;
}
