import axios, { AxiosError } from 'axios';
import type { AxiosRequestConfig } from 'axios';
import type { 
  ApiError,
  LoginRequest, 
  RegisterRequest, 
  AuthResponse,
  RefreshTokenResponse,
  User,
  Workspace,
  WorkspaceMember,
  Board,
  List,
  Task,
  Label,
  Comment,
  Notification
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor to handle errors and token refresh
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiError>) => {
    const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };
    
    if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) {
          const response = await axios.post<RefreshTokenResponse>(`${API_BASE_URL}/auth/refresh`, {
            refreshToken,
          });
          
          localStorage.setItem('accessToken', response.data.accessToken);
          
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${response.data.accessToken}`;
          }
          
          return api(originalRequest);
        }
      } catch (refreshError) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }
    
    return Promise.reject(error);
  }
);

// Auth API
export const authApi = {
  login: (data: LoginRequest) => 
    api.post<AuthResponse>('/auth/login', data).then(res => res.data),
  
  register: (data: RegisterRequest) => 
    api.post<AuthResponse>('/auth/register', data).then(res => res.data),
  
  logout: () => 
    api.post('/auth/logout').then(res => res.data),
  
  me: () => 
    api.get<User>('/auth/me').then(res => res.data),
  
  refresh: (refreshToken: string) => 
    api.post<RefreshTokenResponse>('/auth/refresh', { refreshToken }).then(res => res.data),
};

// Users API
export const usersApi = {
  getById: (id: string) => 
    api.get<User>(`/users/${id}`).then(res => res.data),
  
  update: (id: string, data: Partial<User>) => 
    api.put<User>(`/users/${id}`, data).then(res => res.data),
  
  delete: (id: string) => 
    api.delete(`/users/${id}`).then(res => res.data),
};

// Workspaces API
export const workspacesApi = {
  list: () => 
    api.get<Workspace[]>('/workspaces').then(res => res.data),
  
  create: (data: { name: string; description?: string }) => 
    api.post<Workspace>('/workspaces', data).then(res => res.data),
  
  getById: (id: string) => 
    api.get<Workspace>(`/workspaces/${id}`).then(res => res.data),
  
  update: (id: string, data: { name?: string; description?: string }) => 
    api.put<Workspace>(`/workspaces/${id}`, data).then(res => res.data),
  
  delete: (id: string) => 
    api.delete(`/workspaces/${id}`).then(res => res.data),
  
  addMember: (workspaceId: string, data: { userId: string; role?: string }) => 
    api.post<WorkspaceMember>(`/workspaces/${workspaceId}/members`, data).then(res => res.data),
  
  removeMember: (workspaceId: string, userId: string) => 
    api.delete(`/workspaces/${workspaceId}/members/${userId}`).then(res => res.data),
};

// Boards API
export const boardsApi = {
  list: (workspaceId: string) => 
    api.get<Board[]>(`/workspaces/${workspaceId}/boards`).then(res => res.data),
  
  create: (workspaceId: string, data: { name: string; description?: string }) => 
    api.post<Board>(`/workspaces/${workspaceId}/boards`, data).then(res => res.data),
  
  getById: (id: string) => 
    api.get<Board>(`/boards/${id}`).then(res => res.data),
  
  update: (id: string, data: { name?: string; description?: string }) => 
    api.put<Board>(`/boards/${id}`, data).then(res => res.data),
  
  delete: (id: string) => 
    api.delete(`/boards/${id}`).then(res => res.data),
};

// Lists API
export const listsApi = {
  list: (boardId: string) => 
    api.get<List[]>(`/boards/${boardId}/lists`).then(res => res.data),
  
  create: (boardId: string, data: { name: string; position?: number }) => 
    api.post<List>(`/boards/${boardId}/lists`, data).then(res => res.data),
  
  update: (id: string, data: { name?: string; position?: number }) => 
    api.put<List>(`/lists/${id}`, data).then(res => res.data),
  
  delete: (id: string) => 
    api.delete(`/lists/${id}`).then(res => res.data),
  
  reorder: (id: string, data: { position: number }) => 
    api.put(`/lists/${id}/reorder`, data).then(res => res.data),
};

// Tasks API
export const tasksApi = {
  list: (listId: string) => 
    api.get<Task[]>(`/lists/${listId}/tasks`).then(res => res.data),
  
  create: (listId: string, data: { title: string; description?: string; priority?: string }) => 
    api.post<Task>(`/lists/${listId}/tasks`, data).then(res => res.data),
  
  getById: (id: string) => 
    api.get<Task>(`/tasks/${id}`).then(res => res.data),
  
  update: (id: string, data: { title?: string; description?: string; priority?: string; dueDate?: string }) => 
    api.put<Task>(`/tasks/${id}`, data).then(res => res.data),
  
  delete: (id: string) => 
    api.delete(`/tasks/${id}`).then(res => res.data),
  
  move: (id: string, data: { listId: string; position?: number }) => 
    api.put(`/tasks/${id}/move`, data).then(res => res.data),
  
  reorder: (id: string, data: { position: number }) => 
    api.put(`/tasks/${id}/reorder`, data).then(res => res.data),
  
  assign: (id: string, data: { userId: string }) => 
    api.post(`/tasks/${id}/assign`, data).then(res => res.data),
};

// Labels API
export const labelsApi = {
  list: (workspaceId: string) => 
    api.get<Label[]>(`/workspaces/${workspaceId}/labels`).then(res => res.data),
  
  create: (workspaceId: string, data: { name: string; color: string }) => 
    api.post<Label>(`/workspaces/${workspaceId}/labels`, data).then(res => res.data),
  
  update: (id: string, data: { name?: string; color?: string }) => 
    api.put<Label>(`/labels/${id}`, data).then(res => res.data),
  
  delete: (id: string) => 
    api.delete(`/labels/${id}`).then(res => res.data),
};

// Comments API
export const commentsApi = {
  list: (taskId: string) => 
    api.get<Comment[]>(`/tasks/${taskId}/comments`).then(res => res.data),
  
  create: (taskId: string, data: { content: string }) => 
    api.post<Comment>(`/tasks/${taskId}/comments`, data).then(res => res.data),
  
  update: (id: string, data: { content: string }) => 
    api.put<Comment>(`/comments/${id}`, data).then(res => res.data),
  
  delete: (id: string) => 
    api.delete(`/comments/${id}`).then(res => res.data),
};

// Notifications API
export const notificationsApi = {
  list: () => 
    api.get<Notification[]>('/notifications').then(res => res.data),
  
  markAsRead: (id: string) => 
    api.put(`/notifications/${id}/read`).then(res => res.data),
  
  markAllAsRead: () => 
    api.put('/notifications/read-all').then(res => res.data),
};

// Search API
export const searchApi = {
  search: (query: string) => 
    api.get('/search', { params: { q: query } }).then(res => res.data),
};

export default api;