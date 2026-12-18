import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  Building2,
  FileText,
  FolderLock,
  RefreshCw,
  Users,
} from 'lucide-react';
import { ErrorBanner } from '../../components/common/ErrorBanner';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/authService';

const MODULE_PLACEHOLDERS = [
  {
    title: 'Employees',
    sprint: 'Sprint 2',
    description: 'Employee directory, onboarding, profiles & history timeline.',
    icon: Users,
  },
  {
    title: 'Departments & Dynamic Designations',
    sprint: 'Sprint 3',
    description: 'Office, site & heavy-machinery roles managed dynamically.',
    icon: Building2,
  },
  {
    title: 'Private Document Vault',
    sprint: 'Sprint 3',
    description: 'Encrypted local storage with version history & RBAC.',
    icon: FolderLock,
  },
  {
    title: 'Official PDF Letters',
    sprint: 'Sprint 4–5',
    description: '8 independent letter templates on official letterhead.',
    icon: FileText,
  },
];

export function DashboardPage() {
  const { user } = useAuth();
  const [health, setHealth] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const checkHealth = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await authService.getHealth();
      setHealth(data);
    } catch (err) {
      setError(err.message || 'Unable to verify backend health.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    checkHealth();
  }, [checkHealth]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Dashboard</h2>
          <p className="text-sm text-slate-600">
            Sprint 1 Foundation &mdash; Signed in as{' '}
            <span className="font-semibold text-slate-800">{user?.email}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={checkHealth}
          className="inline-flex items-center gap-2 self-start rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh System Health
        </button>
      </div>

      {/* System Connectivity Card */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center gap-2">
          <Activity className="h-5 w-5 text-blue-900" />
          <h3 className="text-base font-semibold text-slate-900">
            Local Environment Status
          </h3>
        </div>

        {isLoading ? (
          <LoadingSpinner label="Checking backend & PostgreSQL connectivity..." />
        ) : error ? (
          <ErrorBanner
            title="Backend Health Check Failed"
            message={error}
            onRetry={checkHealth}
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-lg bg-slate-50 p-4">
              <p className="text-xs font-medium text-slate-500">API Server</p>
              <p className="mt-1 text-sm font-bold text-emerald-700 uppercase">
                {health?.status || 'ok'}
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 p-4">
              <p className="text-xs font-medium text-slate-500">PostgreSQL Database</p>
              <p
                className={`mt-1 text-sm font-bold uppercase ${
                  health?.database === 'connected'
                    ? 'text-emerald-700'
                    : 'text-rose-700'
                }`}
              >
                {health?.database || 'unknown'}
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 p-4">
              <p className="text-xs font-medium text-slate-500">Active Role</p>
              <p className="mt-1 text-sm font-bold text-blue-900">
                {user?.role || 'UNKNOWN'}
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Module Roadmap Placeholders (No hardcoded company metrics) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-900">
            Upcoming Modules
          </h3>
          <span className="text-xs text-slate-500">
            Live metrics appear as each module is built
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {MODULE_PLACEHOLDERS.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="flex flex-col justify-between rounded-xl border border-dashed border-slate-300 bg-white p-5"
              >
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <div className="rounded-lg bg-blue-50 p-2 text-blue-900">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                      {card.sprint}
                    </span>
                  </div>
                  <h4 className="text-sm font-semibold text-slate-900">
                    {card.title}
                  </h4>
                  <p className="mt-1 text-xs text-slate-600">{card.description}</p>
                </div>
                <p className="mt-4 text-xs font-medium text-slate-400">
                  Placeholder &mdash; Not yet active
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
