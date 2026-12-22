import type {
  ChatMessage,
  ChatMessageDto,
} from "../types/groupChat.types";

export function mapChatMessage(dto: ChatMessageDto): ChatMessage {
  return {
    id: dto.id,
    groupId: dto.group_id,
    senderId: dto.sender.id,
    senderName: dto.sender.full_name,
    content: dto.content,
    createdAt: dto.created_at,
  };
}
