import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { workspacesApi } from '@/api/workspaces';
import type { WorkspaceResponse } from '@/types';

const STATUS_OPTIONS = ['Active', 'InReview', 'Completed', 'Archived'] as const;

interface WorkspaceFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  clientId: string;
  workspace?: WorkspaceResponse;
  onSuccess: () => void;
}

export function WorkspaceFormDialog({
  open,
  onOpenChange,
  clientId,
  workspace,
  onSuccess,
}: WorkspaceFormDialogProps) {
  const isEdit = !!workspace;
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '',
    description: '',
    deadline: '',
    status: 'Active',
  });

  useEffect(() => {
    if (open) {
      setForm({
        name: workspace?.name ?? '',
        description: workspace?.description ?? '',
        deadline: workspace?.deadline ? workspace.deadline.slice(0, 10) : '',
        status: workspace?.status ?? 'Active',
      });
    }
  }, [open, workspace]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;

    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim() || undefined,
        deadline: form.deadline || undefined,
        clientId,
      };

      if (isEdit) {
        await workspacesApi.update(workspace.id, { ...payload, status: form.status as WorkspaceResponse['status'] });
        toast.success('Workspace updated');
      } else {
        await workspacesApi.create(payload);
        toast.success('Workspace created');
      }
      onSuccess();
    } catch {
      toast.error(isEdit ? 'Failed to update workspace' : 'Failed to create workspace');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Workspace' : 'New Workspace'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="ws-name">Name *</Label>
            <Input
              id="ws-name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="ws-desc">Description</Label>
            <Textarea
              id="ws-desc"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="ws-deadline">Deadline</Label>
            <Input
              id="ws-deadline"
              type="date"
              value={form.deadline}
              onChange={(e) => setForm({ ...form, deadline: e.target.value })}
            />
          </div>
          {isEdit && (
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_OPTIONS.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s === 'InReview' ? 'In Review' : s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Workspace'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
