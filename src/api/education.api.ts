import { http } from "./http";
import type { EducationDto, EducationCreateDto, EducationUpdateDto } from "../types/Education";

export async function getEducationsByProfile(profileId: string): Promise<EducationDto[]> {
  const { data } = await http.get<EducationDto[]>(`/Education/profile/${profileId}`);
  return data;
}

export async function getEducationById(id: number): Promise<EducationDto> {
  const { data } = await http.get<EducationDto>(`/Education/${id}`);
  return data;
}

export async function addEducation(education: EducationCreateDto): Promise<EducationDto> {
  const { data } = await http.post<EducationDto>("/Education", education);
  return data;
}

export async function updateEducation(id: number, education: EducationUpdateDto): Promise<EducationDto> {
  const { data } = await http.put<EducationDto>(`/Education/${id}`, education);
  return data;
}

export async function deleteEducation(id: number): Promise<void> {
  await http.delete(`/Education/${id}`);
}
