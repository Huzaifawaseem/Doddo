import React from 'react';
import { useContent } from '../context/ContentContext.tsx';
import { Edit3, Settings, Calendar, LogOut, Image, RotateCcw, Cloud, Lock } from 'lucide-react';

interface AdminBarProps {
  onOpenDashboard: (tab?: string) => void;
  onUnlockSync?: () => void;
}

export const AdminBar: React.FC<AdminBarProps> = ({ onOpenDashboard, onUnlockSync }) => {
  const { isAdmin, hasActivePasscode, logout, resetToDefault } = useContent();

  if (!isAdmin) return null;

  const handleReset = async () => {
    if (!hasActivePasscode) {
      onUnlockSync?.();
      return;
    }
    if (window.confirm('Are you sure you want to reset all texts, prices, and images back to default?')) {
      const ok = await resetToDefault();
      if (ok) {
        window.location.reload();
      }
    }
  };

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-[#0e1d18] text-white border-b border-[#2d5547] px-3 sm:px-4 py-1.5 text-xs flex flex-col md:flex-row md:items-center md:justify-between gap-1.5 md:gap-3 shadow-xl">
      {/* Row 1 (Mobile) / Left: Admin indicator + Live Sync status + Mobile Logout */}
      <div className="flex items-center justify-between gap-2 w-full md:w-auto">
        <div className="flex items-center gap-1.5 min-w-0">
          <span
            className={`w-2 h-2 rounded-full shrink-0 ${
              hasActivePasscode ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400 animate-pulse'
            }`}
          />
          <span className="font-semibold text-emerald-300 truncate">Admin: Huzaifa</span>
          {hasActivePasscode ? (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 text-[10px] font-medium shrink-0">
              <Cloud className="w-3 h-3" />
              <span>Auto Live Sync</span>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => onUnlockSync?.()}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/25 hover:bg-amber-500/40 border border-amber-400/50 text-amber-200 text-[10px] font-semibold shrink-0 cursor-pointer transition-colors"
              title="Re-enter admin password once to publish changes live to all visitors"
            >
              <Lock className="w-3 h-3" />
              <span>Verify Sync</span>
            </button>
          )}
        </div>

        {/* Always-visible Reset & Logout on mobile top row */}
        <div className="flex items-center gap-1.5 md:hidden shrink-0">
          <button
            onClick={handleReset}
            className="inline-flex items-center justify-center p-1.5 text-neutral-300 hover:text-white bg-white/5 rounded-md transition-colors cursor-pointer"
            title="Reset site to original defaults"
            aria-label="Reset defaults"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={logout}
            className="inline-flex items-center gap-1 px-2.5 py-1 bg-red-600/90 hover:bg-red-600 text-white font-semibold rounded-md transition-colors cursor-pointer shadow-sm"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Row 2 (Mobile scrollable chips) / Right Controls (Desktop) */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 md:pb-0">
        <button
          onClick={() => onOpenDashboard('services')}
          className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#203a31] hover:bg-[#2b4c40] text-white font-medium rounded-md transition-colors cursor-pointer border border-[#3e6856] whitespace-nowrap shrink-0"
        >
          <Edit3 className="w-3 h-3 text-emerald-300" />
          <span>Edit Text &amp; Prices</span>
        </button>

        <button
          onClick={() => onOpenDashboard('media')}
          className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#203a31] hover:bg-[#2b4c40] text-white font-medium rounded-md transition-colors cursor-pointer border border-[#3e6856] whitespace-nowrap shrink-0"
        >
          <Image className="w-3 h-3 text-emerald-300" />
          <span>Images</span>
        </button>

        <button
          onClick={() => onOpenDashboard('bookings')}
          className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#203a31] hover:bg-[#2b4c40] text-white font-medium rounded-md transition-colors cursor-pointer border border-[#3e6856] whitespace-nowrap shrink-0"
        >
          <Calendar className="w-3 h-3 text-emerald-300" />
          <span>Bookings</span>
        </button>

        <button
          onClick={() => onOpenDashboard('general')}
          className="inline-flex items-center gap-1 px-2.5 py-1 bg-white/10 hover:bg-white/20 text-white font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Settings className="w-3 h-3" />
          <span>Full CMS</span>
        </button>

        <button
          onClick={handleReset}
          className="hidden md:inline-flex items-center gap-1 px-2.5 py-1 text-neutral-300 hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
          title="Reset site to original defaults"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>

        <button
          onClick={logout}
          className="hidden md:inline-flex items-center gap-1 px-2.5 py-1 bg-red-600/85 hover:bg-red-600 text-white font-semibold rounded-md transition-colors cursor-pointer ml-1 whitespace-nowrap shrink-0"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
};
