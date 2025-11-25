export interface UserRegisterDto {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  gender?: string;
  dateOfBirth?: Date;
  roleId: number;
  profilePhoto?: File;
}

export interface UserLoginDto {
  email: string;
  password: string;
}

export interface UserUpdateDto {
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  gender?: string;
  dateOfBirth?: Date;
  profileImage?: File;
}

export interface UserProfileDto {
  id: string;
  email: string;
  fullName: string;
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  gender?: string;
  dateOfBirth?: string;
  profileImageUrl?: string;
  roleName: string;
}

export interface LoginResponse {
  token: string;
  user?: {
    id: string;
    email: string;
    role?: string;
  };
  message?: string;
}