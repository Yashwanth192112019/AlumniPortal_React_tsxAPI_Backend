import { http } from "./http";
import type { UserLoginDto, LoginResponse, UserRegisterDto, UserProfileDto } from "../types/User";

export async function login(req: UserLoginDto): Promise<LoginResponse> {
  const { data } = await http.post<LoginResponse>("/Token/login", req);
  return data;
}

export async function register(req: UserRegisterDto): Promise<UserProfileDto> {
  const formData = new FormData();
  
  formData.append("Email", req.email);
  formData.append("Password", req.password);
  formData.append("FirstName", req.firstName);
  formData.append("LastName", req.lastName);
  formData.append("RoleId", req.roleId.toString());
  
  if (req.phoneNumber) formData.append("PhoneNumber", req.phoneNumber);
  if (req.gender) formData.append("Gender", req.gender);
  if (req.dateOfBirth) formData.append("DateOfBirth", req.dateOfBirth.toISOString());
  if (req.profilePhoto) formData.append("ProfilePhoto", req.profilePhoto);

  const { data } = await http.post<UserProfileDto>("/User", formData, {
    headers: { "Content-Type": "multipart/form-data" }
  });
  return data;
}