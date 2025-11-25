import { http } from "./http";
import type { LikeDto } from "../types/Like";

export async function likePost(postId: string): Promise<LikeDto> {
  const { data } = await http.post<LikeDto>(`/Like/${postId}`);
  return data;
}

export async function unlikePost(postId: string): Promise<void> {
  await http.delete(`/Like/${postId}`);
}

export async function getPostLikes(postId: string): Promise<LikeDto[]> {
  const { data } = await http.get<LikeDto[]>(`/Like/users/${postId}`);
  return data;
}

export async function getLikesCount(postId: string): Promise<number> {
  const { data } = await http.get<{ likesCount: number }>(`/Like/count/${postId}`);
  return data.likesCount;
}