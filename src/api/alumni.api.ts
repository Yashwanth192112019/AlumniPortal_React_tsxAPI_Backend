import { http } from "./http";
import type { AlumniDto, AlumniCreateDto } from "../types/Alumni";

export async function getAlumniProfiles(): Promise<AlumniDto[]> {
  const { data } = await http.get<AlumniDto[]>("/AlumniProfile");
  return data;
}

export async function getAlumniProfile(id: string): Promise<AlumniDto> {
  const { data } = await http.get<AlumniDto>(`/AlumniProfile/${id}`);
  return data;
}

export async function createAlumniProfile(profile: AlumniCreateDto): Promise<AlumniDto> {
  const formData = new FormData();
  
  formData.append('FullName', profile.fullName);
  formData.append('Phone', profile.phone);
  formData.append('GraduationYear', profile.graduationYear.toString());
  formData.append('Department', profile.department);
  
  if (profile.collegeName && profile.collegeName.trim()) formData.append('CollegeName', profile.collegeName);
  if (profile.gender && profile.gender.trim()) formData.append('Gender', profile.gender);
  if (profile.location && profile.location.trim()) formData.append('Location', profile.location);
  formData.append('LinkedInUrl', profile.linkedInUrl);
  if (profile.bio && profile.bio.trim()) formData.append('Bio', profile.bio);
  if (profile.profileimage) formData.append('profileimage', profile.profileimage);
  formData.append('ProfileVisibleToPublic', 'false');

  const { data } = await http.post<AlumniDto>("/AlumniProfile", formData, {
    headers: { "Content-Type": "multipart/form-data" }
  });
  return data;
}

export async function updateAlumniProfile(id: string, profile: AlumniCreateDto): Promise<AlumniDto> {
  const formData = new FormData();
  
  formData.append('FullName', profile.fullName);
  formData.append('Phone', profile.phone);
  formData.append('GraduationYear', profile.graduationYear.toString());
  formData.append('Department', profile.department);
  
  if (profile.collegeName && profile.collegeName.trim()) formData.append('CollegeName', profile.collegeName);
  if (profile.gender && profile.gender.trim()) formData.append('Gender', profile.gender);
  if (profile.location && profile.location.trim()) formData.append('Location', profile.location);
  formData.append('LinkedInUrl', profile.linkedInUrl);
  if (profile.bio && profile.bio.trim()) formData.append('Bio', profile.bio);
  if (profile.profileimage) formData.append('profileimage', profile.profileimage);
  if (profile.profileVisibleToPublic !== undefined) {
    formData.append('ProfileVisibleToPublic', profile.profileVisibleToPublic.toString());
  }

  const { data } = await http.put<AlumniDto>(`/AlumniProfile/${id}`, formData, {
    headers: { "Content-Type": "multipart/form-data" }
  });
  return data;
}

export async function getAlumniProfileByUserId(userId: string): Promise<AlumniDto> {
  const { data } = await http.get<AlumniDto>(`/AlumniProfile/user/${userId}`);
  return data;
}

export async function deleteAlumniProfile(id: string): Promise<void> {
  await http.delete(`/AlumniProfile/${id}`);
}

export async function approveAlumniProfile(id: string): Promise<AlumniDto> {
  // Try using approve endpoint if available, otherwise use PUT with query param
  try {
    const { data } = await http.put<AlumniDto>(`/AlumniProfile/${id}/approve`);
    return data;
  } catch (error) {
    // Fallback: try with query parameter
    const { data } = await http.put<AlumniDto>(`/AlumniProfile/${id}?approve=true`);
    return data;
  }
}
