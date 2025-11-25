export interface Connection {
  id: string;
  requesterId: string;
  receiverId: string;
  status: 'Pending' | 'Accepted' | 'Rejected';
  requestedAt: string;
  respondedAt?: string;
  requester?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    profileImageUrl?: string;
  };
  receiver?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    profileImageUrl?: string;
  };
}
