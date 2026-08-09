export interface User {
  _id: string;
  username: string;
  email: string;
  displayName: string;
  bio: string;
  techStack: string[];
  location: string;
  createdAt: string;
  lastActive: string;
}

export interface Connection {
  _id: string;
  requester: User | string;
  recipient: User | string;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: string;
  updatedAt: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
  displayName: string;
}

export interface UpdateProfileData {
  displayName?: string;
  bio?: string;
  techStack?: string[];
  location?: string;
}

export interface ApiResponse<T = any> {
  data?: T;
  error?: string;
  message?: string;
}

export interface SearchFilters {
  search?: string;
  tech?: string;
}