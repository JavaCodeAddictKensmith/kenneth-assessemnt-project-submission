import axios, { AxiosInstance, AxiosError } from 'axios';
import {
  User,
  Connection,
  LoginCredentials,
  RegisterData,
  UpdateProfileData,
  SearchFilters,
  ApiResponse
} from '../types';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

class ApiService {
  private api: AxiosInstance;
  private token: string | null = null;

  constructor() {
    this.api = axios.create({
      baseURL: API_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add token to requests if available
    this.api.interceptors.request.use((config) => {
      const token = this.getToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    // Handle response errors
    this.api.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        if (error.response?.status === 401) {
          this.clearToken();
          window.location.href = '/';
        }
        return Promise.reject(error);
      }
    );
  }

  setToken(token: string): void {
    this.token = token;
    localStorage.setItem('token', token);
  }

  getToken(): string | null {
    if (!this.token) {
      this.token = localStorage.getItem('token');
    }
    return this.token;
  }

  clearToken(): void {
    this.token = null;
    localStorage.removeItem('token');
  }

  async register(data: RegisterData): Promise<{ user: User; token: string }> {
    const response = await this.api.post<{ user: User; token: string }>('/auth/register', data);
    return response.data;
  }

  async login(credentials: LoginCredentials): Promise<{ user: User; token: string }> {
    const response = await this.api.post<{ user: User; token: string }>('/auth/login', credentials);
    return response.data;
  }

  async logout(): Promise<void> {
    await this.api.post('/auth/logout');
    this.clearToken();
  }

  async getCurrentUser(): Promise<User> {
    const response = await this.api.get<User>('/auth/me');
    return response.data;
  }

  async getUsers(filters?: SearchFilters): Promise<User[]> {
    const params = new URLSearchParams();
    if (filters?.search) params.append('search', filters.search);
    if (filters?.tech) params.append('tech', filters.tech);
    const response = await this.api.get<User[]>(`/users?${params.toString()}`);
    return response.data;
  }

  async getUser(id: string): Promise<User> {
    const response = await this.api.get<User>(`/users/${id}`);
    return response.data;
  }

  async updateProfile(data: UpdateProfileData): Promise<User> {
    const response = await this.api.patch<User>('/users/me', data);
    return response.data;
  }

  async sendConnectionRequest(recipientId: string): Promise<Connection> {
    const response = await this.api.post<Connection>('/connections/request', { recipientId });
    return response.data;
  }

  async acceptConnectionRequest(connectionId: string): Promise<Connection> {
    const response = await this.api.put<Connection>(`/connections/accept/${connectionId}`);
    return response.data;
  }

  async rejectConnectionRequest(connectionId: string): Promise<Connection> {
    const response = await this.api.put<Connection>(`/connections/reject/${connectionId}`);
    return response.data;
  }

  async getMyConnections(): Promise<Connection[]> {
    const response = await this.api.get<Connection[]>('/connections/my-connections');
    return response.data;
  }

  async getPendingRequests(): Promise<Connection[]> {
    const response = await this.api.get<Connection[]>('/connections/pending-requests');
    return response.data;
  }

  async getSentRequests(): Promise<Connection[]> {
    const response = await this.api.get<Connection[]>('/connections/sent-requests');
    return response.data;
  }

  async removeConnection(connectionId: string): Promise<void> {
    await this.api.delete(`/connections/${connectionId}`);
  }

  // Health check
  async healthCheck(): Promise<{ status: string }> {
    const response = await this.api.get<{ status: string }>('/health');
    return response.data;
  }
}

export const apiService = new ApiService();
export default apiService;