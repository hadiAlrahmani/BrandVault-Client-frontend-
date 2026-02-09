import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  ArrowLeft,
  FileImage,
  Send,
  CheckCircle2,
  RotateCcw,
  Clock,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { publicReviewApi } from '@/api/reviews';
import { formatDate, formatFileSize } from '@/lib/format';
import type {
  PublicReviewResponse,
  PublicAssetSummary,
  AssetDetailResponse,
} from '@/types';

const IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.gif', '.svg', '.webp', '.bmp'];

function isImageFile(fileType: string) {
  return IMAGE_EXTENSIONS.includes(fileType.toLowerCase());
}

export function PublicReviewPage() {
  const { token } = useParams<{ token: string }>();
  const [review, setReview] = useState<PublicReviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Selected asset
  const [selectedAsset, setSelectedAsset] = useState<AssetDetailResponse | null>(null);
  const [assetLoading, setAssetLoading] = useState(false);

  // Author name (persisted in localStorage for convenience)
  const [authorName, setAuthorName] = useState(
    () => localStorage.getItem('bv_reviewer_name') ?? '',
  );

  // Comment state
  const [commentText, setCommentText] = useState('');
  const [commenting, setCommenting] = useState(false);

  // Approval state
  const [approvalComment, setApprovalComment] = useState('');
  const [approving, setApproving] = useState(false);

  useEffect(() => {
    if (!token) return;
    publicReviewApi
      .getReview(token)
      .then((res) => setReview(res.data))
      .catch((err) => {
        const msg = err.response?.data?.error ?? 'This review link is invalid or has expired.';
        setError(msg);
      })
      .finally(() => setLoading(false));
  }, [token]);

  const handleSelectAsset = async (asset: PublicAssetSummary) => {
    if (!token) return;
    setAssetLoading(true);
    try {
      const res = await publicReviewApi.getAsset(token, asset.id);
      setSelectedAsset(res.data);
    } catch {
      toast.error('Failed to load asset');
    } finally {
      setAssetLoading(false);
    }
  };

  const handleBack = () => {
    setSelectedAsset(null);
    setCommentText('');
    setApprovalComment('');
  };

  const saveAuthorName = (name: string) => {
    setAuthorName(name);
    localStorage.setItem('bv_reviewer_name', name);
  };

  const handleAddComment = async () => {
    if (!token || !selectedAsset || !authorName.trim() || !commentText.trim()) return;
    setCommenting(true);
    try {
      await publicReviewApi.addComment(token, selectedAsset.id, {
        authorName: authorName.trim(),
        content: commentText.trim(),
      });
      toast.success('Comment submitted');
      setCommentText('');
    } catch {
      toast.error('Failed to submit comment');
    } finally {
      setCommenting(false);
    }
  };

  const handleApproval = async (actionType: 'Approved' | 'RevisionRequested') => {
    if (!token || !selectedAsset || !authorName.trim()) return;
    setApproving(true);
    try {
      await publicReviewApi.addApproval(token, selectedAsset.id, {
        authorName: authorName.trim(),
        actionType,
        comment: approvalComment.trim() || undefined,
      });
      toast.success(actionType === 'Approved' ? 'Approved!' : 'Revision requested');
      setApprovalComment('');
    } catch {
      toast.error('Failed to submit');
    } finally {
      setApproving(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="mx-auto max-w-4xl space-y-6">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-40 rounded-xl" />
          <Skeleton className="h-60 rounded-xl" />
        </div>
      </div>
    );
  }

  // Error state
  if (error || !review) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-6">
        <Card className="max-w-md w-full">
          <CardContent className="py-10 text-center">
            <Clock className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
            <h1 className="text-xl font-bold mb-2">Review Unavailable</h1>
            <p className="text-muted-foreground">
              {error || 'This review link is invalid or has expired.'}
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const isExpired = new Date(review.expiresAt) < new Date();

  // Asset detail view
  if (selectedAsset) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="mx-auto max-w-4xl space-y-6">
          {/* Back */}
          <button
            onClick={handleBack}
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to assets
          </button>

          {/* Asset info */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <CardTitle className="text-xl">{selectedAsset.name}</CardTitle>
                <StatusBadge status={selectedAsset.status} type="asset" />
              </div>
              <p className="text-sm text-muted-foreground">
                {selectedAsset.fileType.toUpperCase()} &middot; Version {selectedAsset.currentVersion}
              </p>
            </CardHeader>
          </Card>

          {/* Image preview */}
          {isImageFile(selectedAsset.fileType) && token && (
            <Card>
              <CardContent className="p-4">
                <img
                  src={publicReviewApi.getFileUrl(token, selectedAsset.id, selectedAsset.currentVersion)}
                  alt={selectedAsset.name}
                  className="w-full rounded-md"
                />
              </CardContent>
            </Card>
          )}

          {/* Versions */}
          {selectedAsset.versions.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Versions</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Version</TableHead>
                      <TableHead>Size</TableHead>
                      <TableHead>Uploaded By</TableHead>
                      <TableHead>Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {[...selectedAsset.versions].reverse().map((v) => (
                      <TableRow key={v.id}>
                        <TableCell className="font-medium">v{v.versionNumber}</TableCell>
                        <TableCell>{formatFileSize(v.fileSize)}</TableCell>
                        <TableCell>{v.uploadedByName}</TableCell>
                        <TableCell>{formatDate(v.uploadedAt)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

          <Separator />

          {/* Author name */}
          <div className="space-y-2 max-w-sm">
            <Label htmlFor="reviewer-name">Your Name *</Label>
            <Input
              id="reviewer-name"
              placeholder="Enter your name"
              value={authorName}
              onChange={(e) => saveAuthorName(e.target.value)}
            />
          </div>

          {!isExpired && (
            <>
              {/* Add comment */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Leave a Comment</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Textarea
                    placeholder="Write your feedback..."
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    className="min-h-[80px]"
                  />
                  <Button
                    size="sm"
                    disabled={!authorName.trim() || !commentText.trim() || commenting}
                    onClick={handleAddComment}
                  >
                    <Send className="mr-1.5 h-3.5 w-3.5" />
                    {commenting ? 'Sending...' : 'Submit Comment'}
                  </Button>
                </CardContent>
              </Card>

              {/* Approval */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Approval Decision</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Textarea
                    placeholder="Optional comment with your decision..."
                    value={approvalComment}
                    onChange={(e) => setApprovalComment(e.target.value)}
                    className="min-h-[60px]"
                  />
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      disabled={!authorName.trim() || approving}
                      onClick={() => handleApproval('Approved')}
                    >
                      <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" /> Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={!authorName.trim() || approving}
                      onClick={() => handleApproval('RevisionRequested')}
                    >
                      <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Request Revision
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </>
          )}

          {isExpired && (
            <Card>
              <CardContent className="py-6 text-center text-muted-foreground">
                This review link has expired. You can no longer submit feedback.
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    );
  }

  // Asset list view
  return (
    <div className="min-h-screen bg-background p-6">
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold">{review.workspaceName}</h1>
          <p className="text-muted-foreground">
            Review for {review.clientName}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            {isExpired ? (
              <span className="text-destructive">Expired {formatDate(review.expiresAt)}</span>
            ) : (
              <>Expires {formatDate(review.expiresAt)}</>
            )}
          </p>
        </div>

        <Separator />

        {/* Assets */}
        <div>
          <h2 className="text-lg font-semibold mb-4">
            Assets ({review.assets.length})
          </h2>

          {review.assets.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              No assets in this workspace yet.
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {review.assets.map((asset) => (
                <Card
                  key={asset.id}
                  className={`transition-shadow hover:shadow-md overflow-hidden ${
                    isExpired ? '' : 'cursor-pointer'
                  }`}
                  onClick={() => !isExpired && handleSelectAsset(asset)}
                >
                  {isImageFile(asset.fileType) && token ? (
                    <div className="w-full h-40 bg-muted">
                      <img
                        src={publicReviewApi.getFileUrl(token, asset.id, asset.currentVersion)}
                        alt={asset.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : null}
                  <CardContent className="py-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        {!isImageFile(asset.fileType) && (
                          <FileImage className="h-8 w-8 text-muted-foreground" />
                        )}
                        <div>
                          <p className="font-medium">{asset.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {asset.fileType.toUpperCase()} &middot; v{asset.currentVersion}
                          </p>
                        </div>
                      </div>
                      <StatusBadge status={asset.status} type="asset" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {assetLoading && (
          <div className="flex justify-center py-8">
            <div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full" />
          </div>
        )}
      </div>
    </div>
  );
}
