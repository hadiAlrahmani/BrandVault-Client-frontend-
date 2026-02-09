import { Outlet } from 'react-router-dom';
import { Gem } from 'lucide-react';

export function AuthLayout() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-violet-950 via-slate-900 to-slate-950 px-4">
      <div className="w-full max-w-md">
        <div className="mb-8 flex items-center justify-center gap-2.5">
          <Gem className="h-7 w-7 text-violet-400" />
          <span className="text-2xl font-bold tracking-tight text-white">
            BrandVault
          </span>
        </div>
        <Outlet />
      </div>
    </div>
  );
}
