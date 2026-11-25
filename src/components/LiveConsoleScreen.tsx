import { useEffect, useRef } from 'react';
import { ArrowDownToLine, Eraser, Radio } from 'lucide-react';
import type { Language, LogEntry, LogLevel } from '../types/grid';

interface LiveConsoleScreenProps {
  lang: Language;
  logs: LogEntry[];
  isConnected: boolean;
  autoScroll: boolean;
  onToggleConnection: () => void;
  onToggleAutoScroll: () => void;
  onClearLogs: () => void;
}

const LEVEL_STYLES: Record<LogLevel, { label: string; color: string; prefix: string }> = {
  INFO: { label: 'INFO', color: '#22C55E', prefix: '▸' },
  WARN: { label: 'WARN', color: '#F59E0B', prefix: '⚠' },
  ERROR: { label: 'ERROR', color: '#EF4444', prefix: '✖' },
  DEBUG: { label: 'DEBUG', color: '#5B8DEF', prefix: '⊙' },
  SYSTEM: { label: 'SYS', color: '#7C5CFF', prefix: '◆' },
};

export function LiveConsoleScreen({
  lang,
  logs,
  isConnected,
  autoScroll,
  onToggleConnection,
  onToggleAutoScroll,
  onClearLogs,
}: LiveConsoleScreenProps) {
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (autoScroll && bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs.length, autoScroll]);

  return (
    <div className="px-4 sm:px-6 py-6 space-y-4">
      {/* Header Bar */}
      <div className="rounded-2xl bg-[#14151B] border border-[#26282F] px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h1 className="text-base font-bold tracking-wider text-[#22C55E]">LIVE CONSOLE</h1>
          <button
            type="button"
            onClick={onToggleConnection}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1.5 border transition-colors ${
              isConnected
                ? 'border-[#22C55E]/40 bg-[#22C55E]/10 text-[#22C55E]'
                : 'border-[#EF4444]/40 bg-[#EF4444]/10 text-[#EF4444]'
            }`}
          >
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: isConnected ? '#22C55E' : '#EF4444' }}
            />
            <span>{isConnected ? 'LIVE' : 'OFFLINE'}</span>
          </button>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-mono text-[#9CA3AF] tabular-nums">
            {logs.length} {lang === 'es' ? 'eventos' : 'events'}
          </span>
          <button
            type="button"
            onClick={onToggleAutoScroll}
            title={lang === 'es' ? 'Auto-scroll' : 'Auto-scroll'}
            className={`p-2 rounded-lg border transition-colors ${
              autoScroll
                ? 'border-[#5B8DEF]/50 bg-[#5B8DEF]/15 text-[#5B8DEF]'
                : 'border-[#26282F] text-[#9CA3AF] hover:text-white'
            }`}
          >
            <ArrowDownToLine className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onClearLogs}
            title={lang === 'es' ? 'Limpiar consola' : 'Clear logs'}
            className="p-2 rounded-lg border border-[#26282F] text-[#EF4444] hover:bg-[#EF4444]/10 transition-colors"
          >
            <Eraser className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Terminal Body */}
      <div className="rounded-2xl border border-[#26282F] bg-gradient-to-b from-[#1C1E26]/60 to-[#0A0A0F] min-h-[420px] max-h-[600px] overflow-y-auto p-4 font-mono text-xs">
        {logs.length === 0 ? (
          <div className="h-[380px] flex flex-col items-center justify-center text-center">
            <Radio className="w-10 h-10 text-[#22C55E] mb-3" />
            <div className="text-sm font-medium text-[#9CA3AF]">
              {lang === 'es' ? 'Esperando flujo de registros…' : 'Waiting for log stream…'}
            </div>
            <p className="mt-1 text-xs text-[#6B7280]">
              {lang === 'es'
                ? 'Pulsa OFFLINE arriba o realiza una acción en el bot para comenzar.'
                : 'Click OFFLINE above or trigger a bot action to begin.'}
            </p>
          </div>
        ) : (
          <div className="space-y-1.5">
            {logs.map((entry) => {
              const style = LEVEL_STYLES[entry.level];
              return (
                <div key={entry.id} className="leading-relaxed break-words">
                  <span className="text-[#6B7280] tabular-nums mr-2">{entry.timestamp}</span>
                  <span className="font-bold mr-2" style={{ color: style.color }}>
                    {style.prefix} {style.label}
                  </span>
                  <span className="text-[#5B8DEF] mr-2">[{entry.source}]</span>
                  <span className="text-white">{entry.message}</span>
                </div>
              );
            })}
            <div ref={bottomRef} />
          </div>
        )}
      </div>
    </div>
  );
}
