import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Plus,
  Pencil,
  Trash2,
  Calendar,
  FileImage,
  Users,
  Link as LinkIcon,
  Copy,
  MoreHorizontal,
  Eye,
  UserMinus,
  Power,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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
import { WorkspaceFormDialog } from '@/components/workspaces/WorkspaceFormDialog';
import { AssetUploadDialog } from '@/components/assets/AssetUploadDialog';
import { AssignUserDialog } from '@/components/workspaces/AssignUserDialog';
import { ReviewLinkCreateDialog } from '@/components/reviews/ReviewLinkCreateDialog';
import { useAuth } from '@/context/AuthContext';
import { hasRole } from '@/lib/permissions';
import { formatDate } from '@/lib/format';
import { workspacesApi } from '@/api/workspaces';
import { assetsApi } from '@/api/assets';
import { reviewLinksApi } from '@/api/reviews';
import type {
  WorkspaceResponse,
  AssetResponse,
  AssignmentResponse,
  ReviewLinkResponse,
} from '@/types';

export function WorkspaceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [workspace, setWorkspace] = useState<WorkspaceResponse | null>(null);
  const [assets, setAssets] = useState<AssetResponse[]>([]);
  const [assignments, setAssignments] = useState<AssignmentResponse[]>([]);
  const [reviewLinks, setReviewLinks] = useState<ReviewLinkResponse[]>([]);
  const [loading, setLoading] = useState(true);

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [assignOpen, setAssignOpen] = useState(false);
  const [rlCreateOpen, setRlCreateOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const canEdit = hasRole(user?.role, 'Manager');
  const canDelete = hasRole(user?.role, 'Admin');

  const loadData = () => {
    if (!id) return;
    Promise.all([
      workspacesApi.getById(id),
      assetsApi.getAll(id),
      workspacesApi.getAssignments(id),
      reviewLinksApi.getAll(id),
    ])
      .then(([wsRes, aRes, assignRes, rlRes]) => {
        setWorkspace(wsRes.data);
        setAssets(aRes.data);
        setAssignments(assignRes.data);
        setReviewLinks(rlRes.data);
      })
      .catch(() => toast.error('Failed to load workspace'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [id]);

  const handleDeleteWorkspace = async () => {
    if (!id) return;
    setDeleting(true);
    try {
      await workspacesApi.delete(id);
      toast.success('Workspace deleted');
      navigate(`/clients/${workspace?.clientId}`);
    } catch {
      toast.error('Failed to delete workspace');
    } finally {
      setDeleting(false);
    }
  };

  const handleUnassign = async (userId: string) => {
    if (!id) return;
    try {
      await workspacesApi.unassignUser(id, userId);
      toast.success('User unassigned');
      loadData();
    } catch {
      toast.error('Failed to unassign user');
    }
  };

  const handleToggleLink = async (rl: ReviewLinkResponse) => {
    try {
      await reviewLinksApi.update(rl.id, { isActive: !rl.isActive });
      toast.success(rl.isActive ? 'Link deactivated' : 'Link activated');
      loadData();
    } catch {
      toast.error('Failed to update review link');
    }
  };

  const handleDeleteLink = async (rl: ReviewLinkResponse) => {
    try {
      await reviewLinksApi.delete(rl.id);
      toast.success('Review link deleted');
      loadData();
    } catch {
      toast.error('Failed to delete review link');
    }
  };

  const copyReviewUrl = (token: string) => {
    navigator.clipboard.writeText(`${window.location.origin}/review/${token}`);
    toast.success('Review link copied');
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

  if (!workspace) {
    return (
      <div>
        <h1 className="text-2xl font-bold">Workspace not found</h1>
        <Button variant="link" className="mt-2 px-0" onClick={() => navigate('/clients')}>
          Back to Clients
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link to="/clients" className="hover:text-foreground">Clients</Link>
        <span>/</span>
        <Link to={`/clients/${workspace.clientId}`} className="hover:text-foreground">
          {workspace.clientName}
        </Link>
        <span>/</span>
        <span className="text-foreground">{workspace.name}</span>
      </div>

      {/* Workspace info */}
      <Card>
        <CardHeader className="flex flex-row items-start justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <CardTitle className="text-xl">{workspace.name}</CardTitle>
              <StatusBadge status={workspace.status} type="workspace" />
            </div>
            {workspace.description && (
              <p className="text-sm text-muted-foreground">{workspace.description}</p>
            )}
          </div>
          <div className="flex gap-2">
            {canEdit && (
              <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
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
        <CardContent>
          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            {workspace.deadline && (
              <span className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4" /> Deadline: {formatDate(workspace.deadline)}
              </span>
            )}
            <span className="flex items-center gap-1.5">
              <FileImage className="h-4 w-4" /> {assets.length} assets
            </span>
            <span className="flex items-center gap-1.5">
              <Users className="h-4 w-4" /> {assignments.length} members
            </span>
            <span className="flex items-center gap-1.5">
              <LinkIcon className="h-4 w-4" /> {reviewLinks.length} review links
            </span>
          </div>
        </CardContent>
      </Card>

      <Separator />

      {/* Tabs */}
      <Tabs defaultValue="assets">
        <TabsList>
          <TabsTrigger value="assets">Assets ({assets.length})</TabsTrigger>
          <TabsTrigger value="assignments">Team ({assignments.length})</TabsTrigger>
          <TabsTrigger value="review-links">Review Links ({reviewLinks.length})</TabsTrigger>
        </TabsList>

        {/* === Assets Tab === */}
        <TabsContent value="assets" className="space-y-4">
          <div className="flex justify-end">
            {canEdit && (
              <Button size="sm" onClick={() => setUploadOpen(true)}>
                <Plus className="mr-1.5 h-3.5 w-3.5" /> Upload Asset
              </Button>
            )}
          </div>
          {assets.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              No assets yet. Upload one to get started.
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Version</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="hidden md:table-cell">Uploaded By</TableHead>
                    <TableHead className="hidden md:table-cell">Created</TableHead>
                    <TableHead className="w-10" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {assets.map((asset) => (
                    <TableRow
                      key={asset.id}
                      className="cursor-pointer"
                      onClick={() => navigate(`/assets/${asset.id}`)}
                    >
                      <TableCell className="font-medium">{asset.name}</TableCell>
                      <TableCell className="uppercase text-xs">{asset.fileType}</TableCell>
                      <TableCell>v{asset.currentVersion}</TableCell>
                      <TableCell><StatusBadge status={asset.status} type="asset" /></TableCell>
                      <TableCell className="hidden md:table-cell">{asset.uploadedByName}</TableCell>
                      <TableCell className="hidden md:table-cell">{formatDate(asset.createdAt)}</TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={(e) => { e.stopPropagation(); navigate(`/assets/${asset.id}`); }}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </TabsContent>

        {/* === Assignments Tab === */}
        <TabsContent value="assignments" className="space-y-4">
          <div className="flex justify-end">
            {canEdit && (
              <Button size="sm" onClick={() => setAssignOpen(true)}>
                <Plus className="mr-1.5 h-3.5 w-3.5" /> Assign User
              </Button>
            )}
          </div>
          {assignments.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              No team members assigned yet.
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Assigned</TableHead>
                    {canEdit && <TableHead className="w-10" />}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {assignments.map((a) => (
                    <TableRow key={a.id}>
                      <TableCell className="font-medium">{a.userName}</TableCell>
                      <TableCell>{a.userRole}</TableCell>
                      <TableCell>{formatDate(a.assignedAt)}</TableCell>
                      {canEdit && (
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive"
                            onClick={() => handleUnassign(a.userId)}
                          >
                            <UserMinus className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </TabsContent>

        {/* === Review Links Tab === */}
        <TabsContent value="review-links" className="space-y-4">
          <div className="flex justify-end">
            {canEdit && (
              <Button size="sm" onClick={() => setRlCreateOpen(true)}>
                <Plus className="mr-1.5 h-3.5 w-3.5" /> Create Link
              </Button>
            )}
          </div>
          {reviewLinks.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              No review links yet. Create one to share with clients.
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Token</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Expires</TableHead>
                    <TableHead className="hidden md:table-cell">Created By</TableHead>
                    <TableHead className="w-10" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reviewLinks.map((rl) => (
                    <TableRow key={rl.id}>
                      <TableCell className="font-mono text-xs max-w-[200px] truncate">
                        {rl.token}
                      </TableCell>
                      <TableCell>
                        <span className={`text-xs font-medium ${rl.isActive ? 'text-emerald-600' : 'text-gray-400'}`}>
                          {rl.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </TableCell>
                      <TableCell>{formatDate(rl.expiresAt)}</TableCell>
                      <TableCell className="hidden md:table-cell">{rl.createdByName}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => copyReviewUrl(rl.token)}>
                              <Copy className="mr-2 h-4 w-4" /> Copy Link
                            </DropdownMenuItem>
                            {canEdit && (
                              <>
                                <DropdownMenuItem onClick={() => handleToggleLink(rl)}>
                                  <Power className="mr-2 h-4 w-4" />
                                  {rl.isActive ? 'Deactivate' : 'Activate'}
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  className="text-destructive"
                                  onClick={() => handleDeleteLink(rl)}
                                >
                                  <Trash2 className="mr-2 h-4 w-4" /> Delete
                                </DropdownMenuItem>
                              </>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Dialogs */}
      <WorkspaceFormDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        clientId={workspace.clientId}
        workspace={workspace}
        onSuccess={() => { setEditOpen(false); loadData(); }}
      />

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Workspace</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete <strong>{workspace.name}</strong> and all its assets,
              review links, and assignments. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteWorkspace}
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AssetUploadDialog
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        workspaceId={id!}
        onSuccess={() => { setUploadOpen(false); loadData(); }}
      />

      <AssignUserDialog
        open={assignOpen}
        onOpenChange={setAssignOpen}
        workspaceId={id!}
        onSuccess={() => { setAssignOpen(false); loadData(); }}
      />

      <ReviewLinkCreateDialog
        open={rlCreateOpen}
        onOpenChange={setRlCreateOpen}
        workspaceId={id!}
        onSuccess={() => { setRlCreateOpen(false); loadData(); }}
      />
    </div>
  );
}
