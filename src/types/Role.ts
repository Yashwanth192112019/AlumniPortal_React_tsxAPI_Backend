export interface RoleDto {
  id: number;
  roleName: string;
  description?: string;
}

export interface CreateRoleDto {
  roleName: string;
  description?: string;
}
