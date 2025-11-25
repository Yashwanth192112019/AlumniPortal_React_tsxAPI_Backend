import { http } from "./http";
import type { NewsDto, CreateNewsDto, UpdateNewsDto } from "../types/News";

export async function getNews(): Promise<NewsDto[]> {
  const { data } = await http.get<NewsDto[]>("/News");
  return data;
}

export async function getNewsById(id: number): Promise<NewsDto> {
  const { data } = await http.get<NewsDto>(`/News/${id}`);
  return data;
}

export async function createNews(news: CreateNewsDto): Promise<NewsDto> {
  const formData = new FormData();
  formData.append("Title", news.title);
  formData.append("Content", news.content);
  if (news.thumbnail) {
    formData.append("Thumbnail", news.thumbnail);
  }

  const { data } = await http.post<NewsDto>("/News", formData, {
    headers: { "Content-Type": "multipart/form-data" }
  });
  return data;
}

export async function updateNews(id: number, news: UpdateNewsDto): Promise<NewsDto> {
  const formData = new FormData();
  if (news.title) formData.append("Title", news.title);
  if (news.content) formData.append("Content", news.content);
  if (news.thumbnail) formData.append("Thumbnail", news.thumbnail);

  const { data } = await http.put<NewsDto>(`/News/${id}`, formData, {
    headers: { "Content-Type": "multipart/form-data" }
  });
  return data;
}

export async function deleteNews(id: number): Promise<void> {
  await http.delete(`/News/${id}`);
}
