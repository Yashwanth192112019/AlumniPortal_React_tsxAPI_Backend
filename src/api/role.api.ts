import { http } from "./http";
import type { RoleDto, CreateRoleDto } from "../types/Role";

export async function getRoles(): Promise<RoleDto[]> {
  const { data } = await http.get<RoleDto[]>("/Role");
  return data;
}

export async function createRole(role: CreateRoleDto): Promise<RoleDto> {
  const { data } = await http.post<RoleDto>("/Role", role);
  return data;
}

export async function updateRole(id: number, role: Partial<CreateRoleDto>): Promise<RoleDto> {
  const { data } = await http.put<RoleDto>(`/Role/${id}`, role);
  return data;
}

export async function deleteRole(id: number): Promise<void> {
  await http.delete(`/Role/${id}`);
}
