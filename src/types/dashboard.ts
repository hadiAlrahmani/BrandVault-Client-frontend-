export interface DashboardResponse {
  totalClients: number;
  totalWorkspaces: number;
  totalAssets: number;
  assetsByStatus: Record<string, number>;
  activeReviewLinks: number;
  totalComments: number;
  totalApprovals: number;
}
