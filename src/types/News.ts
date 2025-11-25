export interface NewsDto {
  id: number;
  title: string;
  content: string;
  imageUrl?: string;
  publishedAt: string;
  publishedByUserId: string;
}

export interface CreateNewsDto {
  title: string;
  content: string;
  thumbnail?: File;
}

export interface UpdateNewsDto {
  title?: string;
  content?: string;
  thumbnail?: File;
}
