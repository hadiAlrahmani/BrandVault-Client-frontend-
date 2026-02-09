import api from './axios';
import type {
  ClientResponse,
  CreateClientRequest,
  UpdateClientRequest,
} from '@/types';

export const clientsApi = {
  getAll: () =>
    api.get<ClientResponse[]>('/clients'),

  getById: (id: string) =>
    api.get<ClientResponse>(`/clients/${id}`),

  create: (data: CreateClientRequest) =>
    api.post<ClientResponse>('/clients', data),

  update: (id: string, data: UpdateClientRequest) =>
    api.put<ClientResponse>(`/clients/${id}`, data),

  delete: (id: string) =>
    api.delete(`/clients/${id}`),
};
