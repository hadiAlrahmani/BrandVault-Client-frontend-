import api from './axios';
import type {
  WorkspaceResponse,
  CreateWorkspaceRequest,
  UpdateWorkspaceRequest,
  AssignUserRequest,
  AssignmentResponse,
} from '@/types';

export const workspacesApi = {
  getAll: (clientId?: string) =>
    api.get<WorkspaceResponse[]>('/workspaces', {
      params: clientId ? { clientId } : undefined,
    }),

  getById: (id: string) =>
    api.get<WorkspaceResponse>(`/workspaces/${id}`),

  create: (data: CreateWorkspaceRequest) =>
    api.post<WorkspaceResponse>('/workspaces', data),

  update: (id: string, data: UpdateWorkspaceRequest) =>
    api.put<WorkspaceResponse>(`/workspaces/${id}`, data),

  delete: (id: string) =>
    api.delete(`/workspaces/${id}`),

  getAssignments: (id: string) =>
    api.get<AssignmentResponse[]>(`/workspaces/${id}/assignments`),

  assignUser: (id: string, data: AssignUserRequest) =>
    api.post<AssignmentResponse>(`/workspaces/${id}/assignments`, data),

  unassignUser: (workspaceId: string, userId: string) =>
    api.delete(`/workspaces/${workspaceId}/assignments/${userId}`),
};
