export interface EventRegistrationDto {
  id: number;
  eventId: number;
  userId: string;
  registeredAt: Date;
  status: 'Pending' | 'Approved' | 'Rejected';
  event?: {
    title: string;
    startsAt: Date;
    endsAt: Date;
  };
  user?: {
    fullName: string;
    email: string;
  };
}

export interface CreateEventRegistrationDto {
  eventId: number;
}

export interface UpdateEventRegistrationDto {
  status: 'Approved' | 'Rejected';
}
