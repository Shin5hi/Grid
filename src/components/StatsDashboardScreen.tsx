import { useState } from 'react';
import { Clock, Globe, Users, Zap } from 'lucide-react';
import type { ActivityDataPoint, BotStats, Language } from '../types/grid';

interface StatsDashboardScreenProps {
  lang: Language;
  stats: BotStats;
  activityData: ActivityDataPoint[];
}

function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

export function StatsDashboardScreen({
  lang,
  stats,
  activityData,
}: StatsDashboardScreenProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const avgUsers =
    stats.totalServers === 0 ? '—' : (stats.totalUsers / stats.totalServers).toFixed(1);

  const maxVal = Math.max(...activityData.map((d) => d.value), 1);
  const width = 640;
  const height = 180;
  const padX = 20;
  const padY = 18;
  const chartW = width - padX * 2;
  const chartH = height - padY * 2;

  const points = activityData.map((d, i) => {
    const x =
      activityData.length > 1
        ? padX + (i / (activityData.length - 1)) * chartW
        : padX + chartW / 2;
    const y = padY + chartH - (d.value / maxVal) * chartH;
    return { ...d, x, y };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  const areaPath =
    points.length > 1
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padY + chartH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padY + chartH).toFixed(1)} Z`
      : '';

  return (
    <div className="px-4 sm:px-6 py-6 space-y-5">
      {/* Header */}
      <div className="rounded-2xl bg-[#14151B] border border-[#26282F] p-5">
        <h1 className="text-xl font-semibold text-white">
          {lang === 'es' ? 'Estadísticas del bot' : 'Bot Statistics'}
        </h1>
        <p className="mt-1 text-xs text-[#9CA3AF]">
          {lang === 'es'
            ? 'Resumen del rendimiento y alcance de tu bot.'
            : "Overview of your bot's performance and reach."}
        </p>
      </div>

      {/* 2x2 Stat Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          label={lang === 'es' ? 'Servidores totales' : 'Total Servers'}
          value={formatNumber(stats.totalServers)}
          accent="#7C5CFF"
          icon={<Globe className="w-4 h-4 text-[#7C5CFF]" />}
        />
        <StatCard
          label={lang === 'es' ? 'Usuarios totales' : 'Total Users'}
          value={formatNumber(stats.totalUsers)}
          accent="#22C55E"
          icon={<Users className="w-4 h-4 text-[#22C55E]" />}
        />
        <StatCard
          label={lang === 'es' ? 'Comandos activos' : 'Active Commands'}
          value={String(stats.activeCommands)}
          accent="#F59E0B"
          icon={<Zap className="w-4 h-4 text-[#F59E0B]" />}
        />
        <StatCard
          label={lang === 'es' ? 'Tiempo activo' : 'Uptime'}
          value={stats.uptimeFormatted}
          accent="#5B8DEF"
          icon={<Clock className="w-4 h-4 text-[#5B8DEF]" />}
        />
      </div>

      {/* Activity Chart */}
      <section className="rounded-2xl bg-[#14151B] border border-[#26282F] p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-white">
            {lang === 'es' ? 'Actividad en el tiempo' : 'Activity Over Time'}
          </h2>
          {hoveredIdx !== null && points[hoveredIdx] && (
            <span className="text-xs font-mono text-[#A78BFA] tabular-nums">
              {points[hoveredIdx].label}: {points[hoveredIdx].value}{' '}
              {lang === 'es' ? 'comandos' : 'cmds'}
            </span>
          )}
        </div>

        <div className="rounded-xl bg-[#0F1015] p-3">
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-48 overflow-visible">
            {/* Horizontal grid lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((t) => {
              const y = padY + chartH * t;
              return (
                <line
                  key={t}
                  x1={padX}
                  y1={y}
                  x2={padX + chartW}
                  y2={y}
                  stroke="#26282F"
                  strokeOpacity="0.6"
                  strokeWidth="1"
                />
              );
            })}

            {areaPath && <path d={areaPath} fill="#7C5CFF" fillOpacity="0.1" />}
            {linePath && (
              <path
                d={linePath}
                fill="none"
                stroke="#7C5CFF"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {points.map((pt, i) => (
              <g
                key={pt.label}
                onMouseEnter={() => setHoveredIdx(i)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="cursor-pointer"
              >
                <circle cx={pt.x} cy={pt.y} r="12" fill="transparent" />
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={hoveredIdx === i ? 6 : 4.5}
                  fill="#7C5CFF"
                />
                <circle cx={pt.x} cy={pt.y} r="2" fill="#14151B" />
              </g>
            ))}
          </svg>

          <div className="mt-2 flex items-center justify-between px-2">
            {points.map((pt) => (
              <span key={pt.label} className="text-[11px] font-medium text-[#6B7280]">
                {pt.label}
              </span>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#9CA3AF]">
          <span className="w-2 h-2 rounded-full bg-[#7C5CFF]" />
          <span>{lang === 'es' ? 'Comandos ejecutados' : 'Commands Executed'}</span>
        </div>
      </section>

      {/* Quick Summary */}
      <section className="rounded-2xl bg-[#14151B] border border-[#26282F] p-5 space-y-3">
        <h2 className="text-sm font-semibold text-white">
          {lang === 'es' ? 'Resumen rápido' : 'Quick Summary'}
        </h2>
        <div className="border-t border-[#26282F] pt-3 space-y-2.5 text-sm">
          <SummaryRow
            label={lang === 'es' ? 'Promedio usuarios/servidor' : 'Avg Users/Server'}
            value={avgUsers}
          />
          <SummaryRow
            label={lang === 'es' ? 'Comandos disponibles' : 'Commands Available'}
            value={String(stats.activeCommands)}
          />
          <SummaryRow
            label={lang === 'es' ? 'Estado' : 'Status'}
            value={lang === 'es' ? 'Operativo' : 'Operational'}
            valueColor="#22C55E"
          />
          <SummaryRow
            label={lang === 'es' ? 'Tiempo activo' : 'Uptime'}
            value={stats.uptimeFormatted}
          />
        </div>
      </section>
    </div>
  );
}

function StatCard({
  label,
  value,
  accent,
  icon,
}: {
  label: string;
  value: string;
  accent: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl bg-[#14151B] border border-[#26282F] p-4 space-y-3">
      <div className="flex items-center gap-2.5">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
          style={{ backgroundColor: `${accent}1F` }}
        >
          {icon}
        </div>
        <span className="text-xs font-medium text-[#9CA3AF] truncate">{label}</span>
      </div>
      <div className="text-2xl font-bold text-white tabular-nums">{value}</div>
      <div className="w-6 h-0.5 rounded-full" style={{ backgroundColor: accent }} />
    </div>
  );
}

function SummaryRow({
  label,
  value,
  valueColor = '#FFFFFF',
}: {
  label: string;
  value: string;
  valueColor?: string;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[#9CA3AF]">{label}</span>
      <span className="font-medium tabular-nums" style={{ color: valueColor }}>
        {value}
      </span>
    </div>
  );
}
