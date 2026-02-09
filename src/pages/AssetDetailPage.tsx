import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Download,
  Upload,
  Pencil,
  Trash2,
  Send,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { useAuth } from '@/context/AuthContext';
import { hasRole } from '@/lib/permissions';
import { formatDate, formatFileSize } from '@/lib/format';
import { assetsApi } from '@/api/assets';
import type {
  AssetDetailResponse,
  AssetVersionResponse,
  CommentResponse,
  ApprovalResponse,
} from '@/types';

const ASSET_STATUSES = ['Draft', 'InReview', 'Approved', 'RevisionRequested'] as const;

export function AssetDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [asset, setAsset] = useState<AssetDetailResponse | null>(null);
  const [comments, setComments] = useState<CommentResponse[]>([]);
  const [approvals, setApprovals] = useState<ApprovalResponse[]>([]);
  const [loading, setLoading] = useState(true);

  // Edit state
  const [editOpen, setEditOpen] = useState(false);
  const [editName, setEditName] = useState('');
  const [editStatus, setEditStatus] = useState('');
  const [editSaving, setEditSaving] = useState(false);

  // Delete state
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Upload version
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  // Comment
  const [commentText, setCommentText] = useState('');
  const [commenting, setCommenting] = useState(false);

  // Approval
  const [approvalComment, setApprovalComment] = useState('');
  const [approving, setApproving] = useState(false);

  const canEdit = hasRole(user?.role, 'Manager');
  const canDelete = hasRole(user?.role, 'Admin');

  const loadData = () => {
    if (!id) return;
    Promise.all([
      assetsApi.getById(id),
      assetsApi.getComments(id),
      assetsApi.getApprovals(id),
    ])
      .then(([assetRes, commentsRes, approvalsRes]) => {
        setAsset(assetRes.data);
        setComments(commentsRes.data);
        setApprovals(approvalsRes.data);
      })
      .catch(() => toast.error('Failed to load asset'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [id]);

  const handleEdit = async () => {
    if (!id || !editName.trim()) return;
    setEditSaving(true);
    try {
      await assetsApi.update(id, {
        name: editName.trim(),
        status: editStatus as AssetDetailResponse['status'],
      });
      toast.success('Asset updated');
      setEditOpen(false);
      loadData();
    } catch {
      toast.error('Failed to update asset');
    } finally {
      setEditSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!id) return;
    setDeleting(true);
    try {
      await assetsApi.delete(id);
      toast.success('Asset deleted');
      navigate(`/workspaces/${asset?.workspaceId}`);
    } catch {
      toast.error('Failed to delete asset');
    } finally {
      setDeleting(false);
    }
  };

  const handleUploadVersion = async () => {
    if (!id || !uploadFile) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', uploadFile);
      await assetsApi.createVersion(id, fd);
      toast.success('New version uploaded');
      setUploadOpen(false);
      setUploadFile(null);
      loadData();
    } catch {
      toast.error('Failed to upload version');
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = async (v: AssetVersionResponse) => {
    if (!id) return;
    try {
      const res = await assetsApi.downloadVersion(id, v.versionNumber);
      const url = URL.createObjectURL(res.data as Blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${asset?.name ?? 'file'}_v${v.versionNumber}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error('Failed to download');
    }
  };

  const handleAddComment = async () => {
    if (!id || !commentText.trim()) return;
    setCommenting(true);
    try {
      await assetsApi.createComment(id, { content: commentText.trim() });
      toast.success('Comment added');
      setCommentText('');
      loadData();
    } catch {
      toast.error('Failed to add comment');
    } finally {
      setCommenting(false);
    }
  };

  const handleApproval = async (actionType: 'Approved' | 'RevisionRequested') => {
    if (!id) return;
    setApproving(true);
    try {
      await assetsApi.createApproval(id, {
        actionType,
        comment: approvalComment.trim() || undefined,
      });
      toast.success(actionType === 'Approved' ? 'Asset approved' : 'Revision requested');
      setApprovalComment('');
      loadData();
    } catch {
      toast.error('Failed to submit');
    } finally {
      setApproving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-40 rounded-xl" />
        <Skeleton className="h-60 rounded-xl" />
      </div>
    );
  }

  if (!asset) {
    return (
      <div>
        <h1 className="text-2xl font-bold">Asset not found</h1>
        <Button variant="link" className="mt-2 px-0" onClick={() => navigate(-1)}>
          Go back
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link to={`/workspaces/${asset.workspaceId}`} className="hover:text-foreground flex items-center gap-1">
          <ArrowLeft className="h-3.5 w-3.5" /> {asset.workspaceName}
        </Link>
        <span>/</span>
        <span className="text-foreground">{asset.name}</span>
      </div>

      {/* Asset info */}
      <Card>
        <CardHeader className="flex flex-row items-start justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <CardTitle className="text-xl">{asset.name}</CardTitle>
              <StatusBadge status={asset.status} type="asset" />
            </div>
            <p className="text-sm text-muted-foreground">
              {asset.fileType.toUpperCase()} &middot; Version {asset.currentVersion} &middot; Uploaded by {asset.uploadedByName}
            </p>
          </div>
          <div className="flex gap-2">
            {canEdit && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setEditName(asset.name);
                  setEditStatus(asset.status);
                  setEditOpen(true);
                }}
              >
                <Pencil className="mr-1.5 h-3.5 w-3.5" /> Edit
              </Button>
            )}
            {canDelete && (
              <Button variant="outline" size="sm" className="text-destructive" onClick={() => setDeleteOpen(true)}>
                <Trash2 className="mr-1.5 h-3.5 w-3.5" /> Delete
              </Button>
            )}
          </div>
        </CardHeader>
      </Card>

      <Separator />

      {/* Tabs */}
      <Tabs defaultValue="versions">
        <TabsList>
          <TabsTrigger value="versions">Versions ({asset.versions.length})</TabsTrigger>
          <TabsTrigger value="comments">Comments ({comments.length})</TabsTrigger>
          <TabsTrigger value="approvals">Approvals ({approvals.length})</TabsTrigger>
        </TabsList>

        {/* === Versions === */}
        <TabsContent value="versions" className="space-y-4">
          <div className="flex justify-end">
            {canEdit && (
              <Button size="sm" onClick={() => setUploadOpen(true)}>
                <Upload className="mr-1.5 h-3.5 w-3.5" /> Upload Version
              </Button>
            )}
          </div>
          {asset.versions.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">No versions yet.</div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Version</TableHead>
                    <TableHead>Size</TableHead>
                    <TableHead>Uploaded By</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="w-10" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[...asset.versions].reverse().map((v) => (
                    <TableRow key={v.id}>
                      <TableCell className="font-medium">v{v.versionNumber}</TableCell>
                      <TableCell>{formatFileSize(v.fileSize)}</TableCell>
                      <TableCell>{v.uploadedByName}</TableCell>
                      <TableCell>{formatDate(v.uploadedAt)}</TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleDownload(v)}
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </TabsContent>

        {/* === Comments === */}
        <TabsContent value="comments" className="space-y-4">
          {/* Add comment */}
          <div className="flex gap-2">
            <Textarea
              placeholder="Write a comment..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              className="min-h-[60px]"
            />
            <Button
              size="sm"
              className="self-end"
              disabled={!commentText.trim() || commenting}
              onClick={handleAddComment}
            >
              <Send className="mr-1.5 h-3.5 w-3.5" /> Send
            </Button>
          </div>
          {comments.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">No comments yet.</div>
          ) : (
            <div className="space-y-3">
              {comments.map((c) => (
                <Card key={c.id}>
                  <CardContent className="py-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium">
                        {c.authorName}
                        <span className="ml-2 text-xs text-muted-foreground">
                          ({c.authorType})
                        </span>
                      </span>
                      <span className="text-xs text-muted-foreground">{formatDate(c.createdAt)}</span>
                    </div>
                    <p className="text-sm">{c.content}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* === Approvals === */}
        <TabsContent value="approvals" className="space-y-4">
          {/* Add approval */}
          <Card>
            <CardContent className="py-4 space-y-3">
              <Textarea
                placeholder="Optional comment..."
                value={approvalComment}
                onChange={(e) => setApprovalComment(e.target.value)}
                className="min-h-[50px]"
              />
              <div className="flex gap-2">
                <Button
                  size="sm"
                  disabled={approving}
                  onClick={() => handleApproval('Approved')}
                >
                  <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" /> Approve
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={approving}
                  onClick={() => handleApproval('RevisionRequested')}
                >
                  <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Request Revision
                </Button>
              </div>
            </CardContent>
          </Card>
          {approvals.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">No approvals yet.</div>
          ) : (
            <div className="space-y-3">
              {approvals.map((a) => (
                <Card key={a.id}>
                  <CardContent className="py-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium">
                        {a.doneByName}
                        <span className="ml-2 text-xs text-muted-foreground">({a.doneByType})</span>
                      </span>
                      <span className="text-xs text-muted-foreground">{formatDate(a.createdAt)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs font-medium px-2 py-0.5 rounded ${
                          a.actionType === 'Approved'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {a.actionType === 'Approved' ? 'Approved' : 'Revision Requested'}
                      </span>
                      {a.comment && <span className="text-sm text-muted-foreground">{a.comment}</span>}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Edit Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Asset</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="asset-name">Name</Label>
              <Input
                id="asset-name"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={editStatus} onValueChange={setEditStatus}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ASSET_STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s === 'InReview' ? 'In Review' : s === 'RevisionRequested' ? 'Revision Requested' : s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button disabled={editSaving} onClick={handleEdit}>
              {editSaving ? 'Saving...' : 'Save Changes'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Asset</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete <strong>{asset.name}</strong> and all its versions,
              comments, and approvals. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Upload Version Dialog */}
      <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upload New Version</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="version-file">File</Label>
            <Input
              id="version-file"
              type="file"
              onChange={(e) => setUploadFile(e.target.files?.[0] ?? null)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setUploadOpen(false)}>Cancel</Button>
            <Button disabled={!uploadFile || uploading} onClick={handleUploadVersion}>
              {uploading ? 'Uploading...' : 'Upload'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
