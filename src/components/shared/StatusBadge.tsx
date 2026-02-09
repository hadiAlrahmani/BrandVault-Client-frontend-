import { Badge } from '@/components/ui/badge';

const WORKSPACE_COLORS: Record<string, string> = {
  Active: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200',
  InReview: 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200',
  Completed: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  Archived: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200',
};

const ASSET_COLORS: Record<string, string> = {
  Draft: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200',
  InReview: 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200',
  Approved: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200',
  RevisionRequested: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
};

const LABELS: Record<string, string> = {
  InReview: 'In Review',
  RevisionRequested: 'Revision Requested',
};

interface StatusBadgeProps {
  status: string;
  type: 'workspace' | 'asset';
}

export function StatusBadge({ status, type }: StatusBadgeProps) {
  const colors = type === 'workspace' ? WORKSPACE_COLORS : ASSET_COLORS;
  const colorClass = colors[status] ?? '';
  const label = LABELS[status] ?? status;

  return (
    <Badge variant="outline" className={`border-0 ${colorClass}`}>
      {label}
    </Badge>
  );
}
