import { RotateCcw, Settings } from 'lucide-react';

interface SettingsScreenProps {
  onOpenCovers: () => void;
  onResetDemoData: () => void;
}

export function SettingsScreen({
  onOpenCovers,
  onResetDemoData,
}: SettingsScreenProps) {
  return (
    <div className="px-4 sm:px-6 py-6 space-y-5">
      <div className="rounded-2xl bg-[#14151B] border border-[#26282F] p-5 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-[#1C1E26] flex items-center justify-center text-[#9CA3AF]">
          <Settings className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-lg font-semibold text-white">Settings</h1>
          <p className="text-xs text-[#6B7280]">Preferences for the Grid interactive workspace.</p>
        </div>
      </div>

      <div className="rounded-2xl bg-[#14151B] border border-[#26282F] divide-y divide-[#26282F]">
        <div className="p-4 flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-medium text-white">Grid Covers</div>
            <div className="text-xs text-[#9CA3AF]">
              Reopen the initial Grid cover experience
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenCovers}
            className="px-3.5 py-2 rounded-xl border border-[#26282F] bg-[#1C1E26] hover:border-[#7C5CFF]/50 text-xs font-medium text-white transition-colors whitespace-nowrap"
          >
            View Covers
          </button>
        </div>

        <div className="p-4 flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-medium text-white">Reset Local Data</div>
            <div className="text-xs text-[#9CA3AF]">
              Clear saved bots, commands, custom channels, and logs
            </div>
          </div>
          <button
            type="button"
            onClick={onResetDemoData}
            className="px-3.5 py-2 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 hover:bg-[#EF4444]/20 text-xs font-medium text-[#EF4444] flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>
    </div>
  );
}
