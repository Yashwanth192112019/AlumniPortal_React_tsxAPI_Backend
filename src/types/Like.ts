export interface LikeDto {
  id: number;
  postId: number;
  userId: string;
  likedAt: Date;
  user?: {
    fullName: string;
    profileImageUrl?: string;
  };
}
