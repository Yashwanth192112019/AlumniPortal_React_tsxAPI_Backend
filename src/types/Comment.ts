export interface CommentDto {
  id: number;
  content: string;
  postId: number;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
  user?: {
    fullName: string;
    profileImageUrl?: string;
  };
}

export interface CreateCommentDto {
  content: string;
  postId: number;
}

export interface UpdateCommentDto {
  content: string;
}
