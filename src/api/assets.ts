import api from './axios';
import type {
  AssetResponse,
  AssetDetailResponse,
  AssetVersionResponse,
  UpdateAssetRequest,
  CommentResponse,
  CreateCommentRequest,
  ApprovalResponse,
  CreateApprovalRequest,
} from '@/types';

export const assetsApi = {
  getAll: (workspaceId: string) =>
    api.get<AssetResponse[]>('/assets', { params: { workspaceId } }),

  getById: (id: string) =>
    api.get<AssetDetailResponse>(`/assets/${id}`),

  create: (data: FormData) =>
    api.post<AssetResponse>('/assets', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  update: (id: string, data: UpdateAssetRequest) =>
    api.put<AssetResponse>(`/assets/${id}`, data),

  delete: (id: string) =>
    api.delete(`/assets/${id}`),

  getVersions: (id: string) =>
    api.get<AssetVersionResponse[]>(`/assets/${id}/versions`),

  createVersion: (id: string, data: FormData) =>
    api.post<AssetVersionResponse>(`/assets/${id}/versions`, data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  downloadVersion: (id: string, versionNumber: number) =>
    api.get(`/assets/${id}/versions/${versionNumber}/download`, {
      responseType: 'blob',
    }),

  getComments: (id: string) =>
    api.get<CommentResponse[]>(`/assets/${id}/comments`),

  createComment: (id: string, data: CreateCommentRequest) =>
    api.post<CommentResponse>(`/assets/${id}/comments`, data),

  getApprovals: (id: string) =>
    api.get<ApprovalResponse[]>(`/assets/${id}/approvals`),

  createApproval: (id: string, data: CreateApprovalRequest) =>
    api.post<ApprovalResponse>(`/assets/${id}/approvals`, data),
};
