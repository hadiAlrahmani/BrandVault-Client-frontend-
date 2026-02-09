import api from './axios';
import type {
  ReviewLinkResponse,
  CreateReviewLinkRequest,
  UpdateReviewLinkRequest,
  PublicReviewResponse,
  PublicCommentRequest,
  PublicApprovalRequest,
  CommentResponse,
  ApprovalResponse,
  AssetDetailResponse,
} from '@/types';

export const reviewLinksApi = {
  getAll: (workspaceId: string) =>
    api.get<ReviewLinkResponse[]>('/review-links', { params: { workspaceId } }),

  create: (data: CreateReviewLinkRequest) =>
    api.post<ReviewLinkResponse>('/review-links', data),

  update: (id: string, data: UpdateReviewLinkRequest) =>
    api.put<ReviewLinkResponse>(`/review-links/${id}`, data),

  delete: (id: string) =>
    api.delete(`/review-links/${id}`),
};

export const publicReviewApi = {
  getReview: (token: string) =>
    api.get<PublicReviewResponse>(`/reviews/${token}`),

  getAsset: (token: string, assetId: string) =>
    api.get<AssetDetailResponse>(`/reviews/${token}/assets/${assetId}`),

  addComment: (token: string, assetId: string, data: PublicCommentRequest) =>
    api.post<CommentResponse>(`/reviews/${token}/assets/${assetId}/comments`, data),

  addApproval: (token: string, assetId: string, data: PublicApprovalRequest) =>
    api.post<ApprovalResponse>(`/reviews/${token}/assets/${assetId}/approvals`, data),

  getFileUrl: (token: string, assetId: string, versionNumber: number) =>
    `${api.defaults.baseURL}/reviews/${token}/assets/${assetId}/versions/${versionNumber}/download`,
};
