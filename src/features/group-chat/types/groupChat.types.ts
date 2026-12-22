export interface ChatSender {
  id: number;
  member_id: number;
  full_name: string;
}

export interface ChatMessageDto {
  type?: "chat.message";
  id: number;
  group_id: number;
  sender: ChatSender;
  content: string;
  created_at: string;
}

export interface ChatMessage {
  id: number;
  groupId: number;
  senderId: number;
  senderName: string;
  content: string;
  createdAt: string;
}

export interface ChatHistoryResponse {
  next: string | null;
  previous: string | null;
  results: ChatMessageDto[];
}

export interface ChatTicketResponse {
  ticket: string;
  expires_in: number;
}

export interface ChatConnectedEvent {
  type: "chat.connected";
  group_id: number;
}

export interface ChatTypingEvent {
  type: "chat.typing";
  user_id: number;
  is_typing: boolean;
}

export interface ChatErrorEvent {
  type: "chat.error";
  message: string;
}

export interface ChatMessageEvent extends ChatMessageDto {
  type: "chat.message";
}

export type IncomingChatEvent =
  | ChatConnectedEvent
  | ChatMessageEvent
  | ChatTypingEvent
  | ChatErrorEvent;

export type ChatConnectionStatus =
  | "idle"
  | "connecting"
  | "connected"
  | "reconnecting"
  | "error"
  | "closed";
