export interface AlumniCreateDto {
  fullName: string;
  phone: string;
  graduationYear: number;
  department: string;
  collegeName?: string;
  gender?: string;
  location?: string;
  linkedInUrl: string;
  bio?: string;
  profileimage?: File;
  profileVisibleToPublic?: boolean;
}

export interface AlumniDto {
  id: string;
  userId: string;
  fullName: string;
  phone?: string;
  graduationYear: number;
  department: string;
  collegeName?: string;
  gender?: string;
  location?: string;
  linkedInUrl?: string;
  bio?: string;
  alumniProfileImage?: string;
  profileVisibleToPublic: boolean;
  createdAt: string;
  updatedAt?: string;
}
