import { http } from "./http";
import type { CommentDto, CreateCommentDto, UpdateCommentDto } from "../types/Comment";

export async function getCommentsByPost(postId: number): Promise<CommentDto[]> {
  const { data } = await http.get<CommentDto[]>(`/Comment/post/${postId}`);
  return data;
}

export async function createComment(comment: CreateCommentDto): Promise<CommentDto> {
  const { data } = await http.post<CommentDto>("/Comment", comment);
  return data;
}

export async function updateComment(id: number, comment: UpdateCommentDto): Promise<CommentDto> {
  const { data } = await http.put<CommentDto>(`/Comment/${id}`, comment);
  return data;
}

export async function deleteComment(id: number): Promise<void> {
  await http.delete(`/Comment/${id}`);
}
