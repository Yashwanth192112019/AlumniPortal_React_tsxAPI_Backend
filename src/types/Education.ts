export interface EducationDto {
  id: number;
  alumniProfileId: string;
  institution: string;
  degree: string;
  startYear: number;
  endYear?: number;
}

export interface EducationCreateDto {
  alumniProfileId?: string;
  institution: string;
  degree: string;
  startYear: number;
  endYear?: number;
}

export interface EducationUpdateDto {
  institution?: string;
  degree?: string;
  startYear?: number;
  endYear?: number;
}
