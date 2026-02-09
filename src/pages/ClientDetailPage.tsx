import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, ArrowLeft, Calendar, UsersRound } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { ClientFormDialog } from '@/components/clients/ClientFormDialog';
import { DeleteClientDialog } from '@/components/clients/DeleteClientDialog';
import { WorkspaceFormDialog } from '@/components/workspaces/WorkspaceFormDialog';
import { useAuth } from '@/context/AuthContext';
import { hasRole } from '@/lib/permissions';
import { formatDate } from '@/lib/format';
import { clientsApi } from '@/api/clients';
import { workspacesApi } from '@/api/workspaces';
import type { ClientResponse, WorkspaceResponse } from '@/types';

export function ClientDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [client, setClient] = useState<ClientResponse | null>(null);
  const [workspaces, setWorkspaces] = useState<WorkspaceResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [wsCreateOpen, setWsCreateOpen] = useState(false);

  const canEdit = hasRole(user?.role, 'Manager');
  const canDelete = hasRole(user?.role, 'Admin');

  const loadData = () => {
    if (!id) return;
    Promise.all([clientsApi.getById(id), workspacesApi.getAll(id)])
      .then(([clientRes, wsRes]) => {
        setClient(clientRes.data);
        setWorkspaces(wsRes.data);
      })
      .catch(() => toast.error('Failed to load client'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [id]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-40 rounded-xl" />
        <Skeleton className="h-60 rounded-xl" />
      </div>
    );
  }

  if (!client) {
    return (
      <div>
        <h1 className="text-2xl font-bold">Client not found</h1>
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
        <Link to="/clients" className="hover:text-foreground flex items-center gap-1">
          <ArrowLeft className="h-3.5 w-3.5" /> Clients
        </Link>
        <span>/</span>
        <span className="text-foreground">{client.name}</span>
      </div>

      {/* Client info */}
      <Card>
        <CardHeader className="flex flex-row items-start justify-between">
          <div>
            <CardTitle className="text-xl">{client.name}</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">{client.company}</p>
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
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 text-sm">
            {client.email && (
              <div>
                <span className="text-muted-foreground">Email</span>
                <p className="font-medium">{client.email}</p>
              </div>
            )}
            {client.phone && (
              <div>
                <span className="text-muted-foreground">Phone</span>
                <p className="font-medium">{client.phone}</p>
              </div>
            )}
            {client.industry && (
              <div>
                <span className="text-muted-foreground">Industry</span>
                <p className="font-medium">{client.industry}</p>
              </div>
            )}
            <div>
              <span className="text-muted-foreground">Created</span>
              <p className="font-medium">{formatDate(client.createdAt)}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Separator />

      {/* Workspaces */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Workspaces</h2>
        {canEdit && (
          <Button size="sm" onClick={() => setWsCreateOpen(true)}>
            <Plus className="mr-1.5 h-3.5 w-3.5" /> New Workspace
          </Button>
        )}
      </div>

      {workspaces.length === 0 ? (
        <div className="py-8 text-center text-muted-foreground">
          No workspaces yet. Create one to start organizing assets.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {workspaces.map((ws) => (
            <Card
              key={ws.id}
              className="cursor-pointer transition-shadow hover:shadow-md"
              onClick={() => navigate(`/workspaces/${ws.id}`)}
            >
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{ws.name}</CardTitle>
                  <StatusBadge status={ws.status} type="workspace" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  {ws.deadline && (
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" /> {formatDate(ws.deadline)}
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    <UsersRound className="h-3 w-3" /> {ws.assignmentCount} assigned
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Dialogs */}
      <ClientFormDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        client={client}
        onSuccess={() => {
          setEditOpen(false);
          loadData();
        }}
      />

      <DeleteClientDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        client={client}
        onSuccess={() => navigate('/clients')}
      />

      <WorkspaceFormDialog
        open={wsCreateOpen}
        onOpenChange={setWsCreateOpen}
        clientId={client.id}
        onSuccess={() => {
          setWsCreateOpen(false);
          loadData();
        }}
      />
    </div>
  );
}
