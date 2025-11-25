import { http } from "./http";
import type { PostDto, PostCreateDto, LikeDto, CommentDto, CommentCreateDto, CommentUpdateDto } from "../types/Post";

export async function getPosts(): Promise<PostDto[]> {
  const { data } = await http.get<PostDto[]>("/Post");
  return data;
}

export async function getPostById(id: string): Promise<PostDto> {
  const { data } = await http.get<PostDto>(`/Post/${id}`);
  return data;
}

export async function getPostsByUser(userId: string): Promise<PostDto[]> {
  const { data } = await http.get<PostDto[]>(`/Post/user/${userId}`);
  return data;
}

export async function createPost(post: PostCreateDto): Promise<PostDto> {
  const formData = new FormData();
  if (post.caption) formData.append("Caption", post.caption);
  if (post.postimage) formData.append("postimage", post.postimage);
  
  const { data } = await http.post<PostDto>("/Post", formData, {
    headers: { "Content-Type": "multipart/form-data" }
  });
  return data;
}

export async function updatePost(id: string, post: PostCreateDto): Promise<PostDto> {
  const formData = new FormData();
  if (post.caption) formData.append("Caption", post.caption);
  if (post.postimage) formData.append("postimage", post.postimage);
  
  const { data } = await http.put<PostDto>(`/Post/${id}`, formData, {
    headers: { "Content-Type": "multipart/form-data" }
  });
  return data;
}

export async function deletePost(id: string): Promise<void> {
  await http.delete(`/Post/${id}`);
}

export async function likePost(postId: string): Promise<any> {
  const { data } = await http.post(`/Like/${postId}`);
  return data;
}

export async function unlikePost(postId: string): Promise<any> {
  const { data } = await http.delete(`/Like/${postId}`);
  return data;
}

export async function getLikesCount(postId: string): Promise<{ postId: string; likesCount: number }> {
  const { data } = await http.get(`/Like/count/${postId}`);
  return data;
}

export async function getLikedUsers(postId: string): Promise<LikeDto[]> {
  const { data } = await http.get<LikeDto[]>(`/Like/users/${postId}`);
  return data;
}

export async function getCommentsByPost(postId: string): Promise<CommentDto[]> {
  const { data } = await http.get<CommentDto[]>(`/Comment/post/${postId}`);
  return data;
}

export async function addComment(comment: CommentCreateDto): Promise<CommentDto> {
  const { data } = await http.post<CommentDto>("/Comment", comment);
  return data;
}

export async function updateComment(id: string, comment: CommentUpdateDto): Promise<CommentDto> {
  const { data } = await http.put<CommentDto>(`/Comment/${id}`, comment);
  return data;
}

export async function deleteComment(id: string): Promise<void> {
  await http.delete(`/Comment/${id}`);
}
