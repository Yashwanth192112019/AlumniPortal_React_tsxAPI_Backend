export interface EmploymentDto {
  id: number;
  alumniProfileId: string;
  company: string;
  title: string;
  startDate?: string;
  endDate?: string;
  isCurrent: boolean;
}

export interface EmploymentCreateDto {
  alumniProfileId?: string;
  company: string;
  title: string;
  startDate?: string;
  endDate?: string;
  isCurrent: boolean;
}

export interface EmploymentUpdateDto {
  company?: string;
  title?: string;
  startDate?: string;
  endDate?: string;
  isCurrent?: boolean;
}
