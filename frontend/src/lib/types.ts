export interface User {
  id: string;
  email: string;
  name: string;
  avatar: string | null;
  bio: string | null;
  location: string | null;
  timeCredits: number;
  createdAt: string;
}

export interface Service {
  id: string;
  title: string;
  description: string;
  category: string;
  timeValue: number;
  status: string;
  imageUrl: string | null;
  createdAt: string;
  updatedAt: string;
  providerId: string;
  provider: User;
  requests?: ServiceRequest[];
}

export interface ServiceRequest {
  id: string;
  message: string | null;
  status: string;
  createdAt: string;
  serviceId: string;
  requesterId: string;
  service?: Service;
  requester?: User;
  transaction?: Transaction;
  review?: Review;
}

export interface Transaction {
  id: string;
  amount: number;
  status: string;
  createdAt: string;
  senderId: string;
  receiverId: string;
  sender: User;
  receiver: User;
  serviceRequest?: { service?: { id: string; title: string } };
}

export interface Review {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  reviewerId: string;
  revieweeId: string;
  reviewer?: User;
  serviceRequest?: { service?: { id: string; title: string } };
}

export type Paginated<T> = {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};
