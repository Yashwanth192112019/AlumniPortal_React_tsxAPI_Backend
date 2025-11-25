import { http } from "./http";
import type { MessageDto, SendMessageRequest } from "../types/Message";

export async function sendMessage(request: SendMessageRequest): Promise<MessageDto> {
  const { data } = await http.post<{ message: string; data: MessageDto }>("/Message/send", request);
  return data.data;
}

export async function getConversation(otherUserId: string): Promise<MessageDto[]> {
  const { data } = await http.get<MessageDto[]>(`/Message/conversation/${otherUserId}`);
  return data;
}

export async function getMyMessages(): Promise<MessageDto[]> {
  const { data } = await http.get<MessageDto[]>("/Message/me");
  return data;
}

export async function markAsRead(messageId: string): Promise<void> {
  await http.put(`/Message/mark-read/${messageId}`);
}

export async function deleteMessage(messageId: string): Promise<void> {
  await http.delete(`/Message/${messageId}`);
}
