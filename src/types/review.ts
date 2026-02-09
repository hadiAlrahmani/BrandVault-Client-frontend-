import type { ApprovalActionType, AssetStatus } from './enums';

export interface CreateReviewLinkRequest {
  workspaceId: string;
  expiresInDays?: number;
}

export interface UpdateReviewLinkRequest {
  isActive: boolean;
  expiresAt?: string;
}

export interface ReviewLinkResponse {
  id: string;
  token: string;
  expiresAt: string;
  isActive: boolean;
  workspaceId: string;
  workspaceName: string;
  createdById: string;
  createdByName: string;
  createdAt: string;
}

export interface PublicReviewResponse {
  workspaceName: string;
  clientName: string;
  expiresAt: string;
  assets: PublicAssetSummary[];
}

export interface PublicAssetSummary {
  id: string;
  name: string;
  fileType: string;
  currentVersion: number;
  status: AssetStatus;
  createdAt: string;
}

export interface PublicCommentRequest {
  authorName: string;
  content: string;
}

export interface PublicApprovalRequest {
  authorName: string;
  actionType: ApprovalActionType;
  comment?: string;
}
