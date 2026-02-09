import type { AssetStatus, ApprovalActionType, AuthorType } from './enums';

export interface UpdateAssetRequest {
  name: string;
  status: AssetStatus;
}

export interface AssetResponse {
  id: string;
  name: string;
  fileType: string;
  currentVersion: number;
  status: AssetStatus;
  workspaceId: string;
  workspaceName: string;
  uploadedById: string;
  uploadedByName: string;
  createdAt: string;
}

export interface AssetDetailResponse extends AssetResponse {
  versions: AssetVersionResponse[];
}

export interface AssetVersionResponse {
  id: string;
  versionNumber: number;
  filePath: string;
  thumbnailPath?: string;
  fileSize: number;
  uploadedById: string;
  uploadedByName: string;
  uploadedAt: string;
}

export interface CommentResponse {
  id: string;
  authorName: string;
  authorType: AuthorType;
  content: string;
  assetId: string;
  reviewLinkId?: string;
  createdAt: string;
}

export interface CreateCommentRequest {
  content: string;
}

export interface ApprovalResponse {
  id: string;
  actionType: ApprovalActionType;
  comment?: string;
  doneByName: string;
  doneByType: AuthorType;
  assetId: string;
  reviewLinkId?: string;
  createdAt: string;
}

export interface CreateApprovalRequest {
  actionType: ApprovalActionType;
  comment?: string;
}
