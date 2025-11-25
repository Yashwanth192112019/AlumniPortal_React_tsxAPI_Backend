export interface PostDto {
  id: string;
  userId: string;
  caption?: string;
  imageUrl?: string;
  createdAt: string;
  user?: {
    firstName: string;
    lastName: string;
    profileImageUrl?: string;
  };
  likesCount?: number;
  commentsCount?: number;
}

export interface PostCreateDto {
  caption?: string;
  postimage?: File;
}

export interface LikeDto {
  id: string;
  postId: string;
  userId: string;
  user?: {
    firstName: string;
    lastName: string;
    profileImageUrl?: string;
  };
}

export interface CommentDto {
  id: string;
  postId: string;
  userId: string;
  content: string;
  createdAt: string;
  user?: {
    firstName: string;
    lastName: string;
    profileImageUrl?: string;
  };
}

export interface CommentCreateDto {
  postId: string;
  content: string;
}

export interface CommentUpdateDto {
  content: string;
}
