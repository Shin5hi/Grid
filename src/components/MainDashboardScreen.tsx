import { ChevronRight, Cpu, Hash, Power, Shield, Slash, Terminal, Users, Clock, Wifi } from 'lucide-react';
import type { AppRoute, BotProfile, BotStatus, Language } from '../types/grid';

interface MainDashboardScreenProps {
  lang: Language;
  botStatus: BotStatus;
  bots: BotProfile[];
  onSelectBot: (id: string) => void;
  onToggleOnline: () => void;
  onNavigate: (route: AppRoute) => void;
}

export function MainDashboardScreen({
  lang,
  botStatus,
  bots,
  onSelectBot,
  onToggleOnline,
  onNavigate,
}: MainDashboardScreenProps) {
  const hasBot = Boolean(botStatus.botName);

  const quickAccessItems: {
    route: AppRoute;
    title: string;
    subtitle: string;
    icon: typeof Terminal;
    code: string;
  }[] = [
    {
      route: 'live_console',
      title: lang === 'es' ? 'Consola en vivo' : 'Live Console',
      subtitle: lang === 'es' ? 'Ver eventos y registros del bot' : 'View bot events and logs',
      icon: Terminal,
      code: 'C',
    },
    {
      route: 'auto_mod',
      title: 'AutoMod',
      subtitle: lang === 'es' ? 'Revisar reglas de moderación' : 'Review moderation settings',
      icon: Shield,
      code: 'A',
    },
    {
      route: 'command_builder',
      title: lang === 'es' ? 'Comandos' : 'Commands',
      subtitle: lang === 'es' ? 'Gestionar comandos del bot' : 'Manage bot commands',
      icon: Slash,
      code: '/',
    },
    {
      route: 'bot_creation',
      title: lang === 'es' ? 'Lanzar bot' : 'Bot Launch',
      subtitle: lang === 'es' ? 'Crear o conectar un bot' : 'Create or connect a bot',
      icon: Cpu,
      code: 'B',
    },
  ];

  return (
    <div className="px-4 sm:px-6 py-6 space-y-6">
      {/* BOT OVERVIEW */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#26282F] pb-5">
        <div>
          <div className="text-[11px] font-bold tracking-wider text-[#6B7280] uppercase">
            {lang === 'es' ? 'RESUMEN DEL BOT' : 'BOT OVERVIEW'}
          </div>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-white tracking-tight">
            {botStatus.botName || (lang === 'es' ? 'Sin bot seleccionado' : 'No bot selected')}
          </h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-sm">
            <span
              className={`font-medium ${
                botStatus.isOnline ? 'text-[#22C55E]' : 'text-[#6B7280]'
              }`}
            >
              {botStatus.isOnline ? (lang === 'es' ? 'En línea' : 'Online') : 'Offline'}
            </span>
            {botStatus.specialization && (
              <>
                <span className="text-[#6B7280]">·</span>
                <span className="text-[#9CA3AF] capitalize">{botStatus.specialization.replace('_', ' ')}</span>
              </>
            )}
            {botStatus.applicationId && (
              <>
                <span className="text-[#6B7280]">·</span>
                <span className="font-mono text-xs text-[#6B7280] tabular-nums">
                  ID {botStatus.applicationId}
                </span>
              </>
            )}
            {botStatus.discordUsername && (
              <>
                <span className="text-[#6B7280]">·</span>
                <span className="text-xs font-medium text-[#22D3EE]">
                  Discord: {botStatus.discordUsername}
                </span>
              </>
            )}
          </div>
          <p className="mt-2 text-sm text-[#9CA3AF]">
            {hasBot
              ? lang === 'es'
                ? 'Estado y métricas en tiempo real de este bot.'
                : 'Status and metrics for this bot.'
              : lang === 'es'
                ? 'Crea o selecciona un bot en Proyectos para ver su panel.'
                : 'Create or select a bot to view its dashboard.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {bots.length > 1 && (
            <select
              value={bots.find((b) => b.botName === botStatus.botName)?.id ?? ''}
              onChange={(e) => onSelectBot(e.target.value)}
              aria-label={lang === 'es' ? 'Seleccionar bot' : 'Select bot'}
              className="px-3 py-2 rounded-xl border border-[#26282F] bg-[#14151B] text-xs font-medium text-white focus:outline-none focus:border-[#7C5CFF]"
            >
              {bots.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.botName}
                </option>
              ))}
            </select>
          )}
          {hasBot ? (
            <button
              type="button"
              onClick={onToggleOnline}
              className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                botStatus.isOnline
                  ? 'border-[#EF4444]/40 bg-[#EF4444]/10 text-[#EF4444] hover:bg-[#EF4444]/20'
                  : 'border-[#22C55E]/40 bg-[#22C55E]/10 text-[#22C55E] hover:bg-[#22C55E]/20'
              }`}
            >
              <Power className="w-3.5 h-3.5" />
              <span>
                {botStatus.isOnline
                  ? lang === 'es'
                    ? 'Desconectar'
                    : 'Go Offline'
                  : lang === 'es'
                    ? 'Conectar'
                    : 'Go Online'}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('bot_creation')}
              className="px-4 py-2 rounded-xl bg-[#7C5CFF] hover:bg-[#6A48F5] text-xs font-semibold text-white transition-colors whitespace-nowrap"
            >
              {lang === 'es' ? 'Crear primer bot' : 'Create First Bot'}
            </button>
          )}
        </div>
      </section>

      {/* SMART SUMMARY */}
      <section>
        <div className="text-[11px] font-bold tracking-wider text-[#6B7280] uppercase mb-3">
          {lang === 'es' ? 'RESUMEN INTELIGENTE' : 'SMART SUMMARY'}
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <StatCard
            title={lang === 'es' ? 'Servidores' : 'Servers'}
            value={String(botStatus.serverCount)}
            accent="#7C5CFF"
            icon={<Hash className="w-4 h-4 text-[#7C5CFF]" />}
          />
          <StatCard
            title={lang === 'es' ? 'Miembros' : 'Members'}
            value={String(botStatus.memberCount)}
            accent="#7C5CFF"
            icon={<Users className="w-4 h-4 text-[#7C5CFF]" />}
          />
          <StatCard
            title={lang === 'es' ? 'Tiempo activo' : 'Uptime'}
            value={botStatus.uptimeFormatted}
            accent="#5B8DEF"
            icon={<Clock className="w-4 h-4 text-[#5B8DEF]" />}
          />
          <StatCard
            title="Ping"
            value={botStatus.ping > 0 ? `${botStatus.ping} ms` : '—'}
            accent="#5B8DEF"
            icon={<Wifi className="w-4 h-4 text-[#5B8DEF]" />}
          />
        </div>
      </section>

      {/* QUICK ACCESS */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <span className="text-[11px] font-bold tracking-wider text-[#6B7280] uppercase">
            {lang === 'es' ? 'ACCESO RÁPIDO' : 'QUICK ACCESS'}
          </span>
          <button
            type="button"
            onClick={() => onNavigate('tool_library')}
            className="text-xs font-medium text-[#7C5CFF] hover:text-[#A78BFA] transition-colors"
          >
            {lang === 'es' ? 'Ver todo' : 'View all'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {quickAccessItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => onNavigate(item.route)}
                className="w-full text-left rounded-2xl bg-[#14151B] border border-[#26282F] hover:border-[#7C5CFF]/50 p-4 flex items-center gap-3.5 transition-colors group"
              >
                <div className="w-11 h-11 rounded-xl bg-[#1C1E26] flex items-center justify-center text-white shrink-0">
                  <Icon className="w-5 h-5 text-[#A78BFA]" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-white truncate">{item.title}</div>
                  <div className="text-xs text-[#9CA3AF] truncate">{item.subtitle}</div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#6B7280] group-hover:text-white transition-colors shrink-0" />
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: string;
  accent: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl bg-[#14151B] border border-[#26282F] p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[#9CA3AF]">{title}</span>
        {icon}
      </div>
      <div className="mt-2 text-2xl sm:text-3xl font-bold text-white tabular-nums">{value}</div>
    </div>
  );
}
