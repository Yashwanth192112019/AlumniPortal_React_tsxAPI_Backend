export interface EventDto {
  id: number;
  title: string;
  description: string;
  startsAt: string;
  endsAt: string;
  isApproved: boolean;
  isPublic: boolean;
  createdByUserId: string;
  approvedByUserId?: string;
  rejectionReason?: string;
  imageUrl?: string;
}

export interface CreateEventDto {
  title: string;
  description: string;
  startsAt: Date;
  endsAt: Date;
  image?: File;
}
