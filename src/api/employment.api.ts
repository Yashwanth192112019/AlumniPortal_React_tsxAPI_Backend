import { http } from "./http";
import type { EmploymentDto, EmploymentCreateDto, EmploymentUpdateDto } from "../types/Employment";

export async function getEmploymentsByProfile(profileId: string): Promise<EmploymentDto[]> {
  const { data } = await http.get<EmploymentDto[]>(`/Employment/profile/${profileId}`);
  return data;
}

export async function getEmploymentById(id: number): Promise<EmploymentDto> {
  const { data } = await http.get<EmploymentDto>(`/Employment/${id}`);
  return data;
}

export async function addEmployment(employment: EmploymentCreateDto): Promise<{ message: string; data: EmploymentDto }> {
  const { data } = await http.post<{ message: string; data: EmploymentDto }>("/Employment", employment);
  return data;
}

export async function updateEmployment(id: number, employment: EmploymentUpdateDto): Promise<{ message: string; data: EmploymentDto }> {
  const { data } = await http.put<{ message: string; data: EmploymentDto }>(`/Employment/${id}`, employment);
  return data;
}

export async function deleteEmployment(id: number): Promise<void> {
  await http.delete(`/Employment/${id}`);
}
