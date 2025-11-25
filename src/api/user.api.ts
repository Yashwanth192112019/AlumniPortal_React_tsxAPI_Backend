import { http } from "./http";
import type { UserProfileDto, UserUpdateDto } from "../types/User";

export async function getCurrentUser(): Promise<UserProfileDto> {
  const { data } = await http.get<UserProfileDto>("/User/me");
  return data;
}

export async function getUserById(id: string): Promise<UserProfileDto> {
  const { data } = await http.get<UserProfileDto>(`/User/${id}`);
  return data;
}

export async function updateUserProfile(id: string, update: UserUpdateDto): Promise<UserProfileDto> {
  const formData = new FormData();
  
  if (update.firstName) formData.append("FirstName", update.firstName);
  if (update.lastName) formData.append("LastName", update.lastName);
  if (update.phoneNumber) formData.append("PhoneNumber", update.phoneNumber);
  if (update.gender) formData.append("Gender", update.gender);
  if (update.dateOfBirth) formData.append("DateOfBirth", update.dateOfBirth.toISOString());
  if (update.profileImage) formData.append("ProfileImage", update.profileImage);

  const { data } = await http.put<UserProfileDto>(`/User/${id}`, formData, {
    headers: { "Content-Type": "multipart/form-data" }
  });
  return data;
}

export async function getAllUsers(): Promise<UserProfileDto[]> {
  const { data } = await http.get<UserProfileDto[]>("/User");
  return data;
}