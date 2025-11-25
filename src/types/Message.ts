export interface MessageDto {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  sentAt: string;
  isRead: boolean;
  sender?: {
    fullName: string;
    profileImageUrl?: string;
  };
  receiver?: {
    fullName: string;
    profileImageUrl?: string;
  };
}

export interface SendMessageRequest {
  receiverId: string;
  content: string;
}
