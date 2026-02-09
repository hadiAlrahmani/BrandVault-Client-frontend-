import type { WorkspaceStatus, UserRole } from './enums';

export interface CreateWorkspaceRequest {
  name: string;
  description?: string;
  deadline?: string;
  clientId: string;
}

export interface UpdateWorkspaceRequest {
  name: string;
  description?: string;
  deadline?: string;
  status: WorkspaceStatus;
}

export interface WorkspaceResponse {
  id: string;
  name: string;
  description?: string;
  deadline?: string;
  status: WorkspaceStatus;
  clientId: string;
  clientName: string;
  createdById: string;
  createdByName: string;
  createdAt: string;
  assignmentCount: number;
}

export interface AssignUserRequest {
  userId: string;
}

export interface AssignmentResponse {
  id: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  assignedAt: string;
}
