import { useState, type ReactNode } from 'react';
import {
  Activity,
  ArrowLeft,
  Bell,
  BookOpen,
  FolderGit2,
  GitBranch,
  Home,
  Music,
  Search,
  Settings,
  Shield,
  Slash,
  Terminal,
  X,
} from 'lucide-react';
import type { AppRoute, BotProfile, BotStatus, Language, NotificationItem, TreeCategory } from '../types/grid';
import { GridLogo } from './GridLogo';
import { OrionBubble } from './OrionBubble';
import { resolveChannelRoute } from '../utils/gridHelpers';

interface AppLayoutProps {
  currentRoute: AppRoute;
  lang: Language;
  botStatus: BotStatus;
  bots: BotProfile[];
  notifications: NotificationItem[];
  treeCategories: TreeCategory[];
  onNavigate: (route: AppRoute) => void;
  onMarkAllRead: () => void;
  onClearNotifications: () => void;
  children: ReactNode;
}

const PRIMARY_NAV_ITEMS: {
  route: AppRoute;
  labelEs: string;
  labelEn: string;
  icon: typeof Home;
}[] = [
  { route: 'dashboard', labelEs: 'Inicio', labelEn: 'Home', icon: Home },
  { route: 'bot_creation', labelEs: 'Proyectos', labelEn: 'Projects', icon: FolderGit2 },
  { route: 'tool_library', labelEs: 'The Tree', labelEn: 'The Tree', icon: GitBranch },
  { route: 'doubt_assistant', labelEs: 'Notas y Orión', labelEn: 'Notes', icon: BookOpen },
  { route: 'settings', labelEs: 'Ajustes', labelEn: 'Settings', icon: Settings },
];

const TOOL_SHORTCUTS: {
  route: AppRoute;
  label: string;
  icon: typeof Terminal;
}[] = [
  { route: 'live_console', label: 'Live Console', icon: Terminal },
  { route: 'auto_mod', label: 'AutoMod', icon: Shield },
  { route: 'command_builder', label: 'Command Builder', icon: Slash },
  { route: 'stats_dashboard', label: 'Stats Dashboard', icon: Activity },
  { route: 'music_player', label: 'Music Player', icon: Music },
];

const SUB_ROUTES = new Set<AppRoute>([
  'live_console',
  'auto_mod',
  'command_builder',
  'stats_dashboard',
  'music_player',
]);

export function AppLayout({
  currentRoute,
  lang,
  botStatus,
  bots,
  notifications,
  treeCategories,
  onNavigate,
  onMarkAllRead,
  onClearNotifications,
  children,
}: AppLayoutProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [bellOpen, setBellOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const isSubRoute = SUB_ROUTES.has(currentRoute);

  const searchableItems = [
    ...PRIMARY_NAV_ITEMS.map((i) => ({
      id: i.route,
      label: lang === 'es' ? i.labelEs : i.labelEn,
      group: lang === 'es' ? 'Navegación' : 'Navigation',
      route: i.route,
    })),
    ...TOOL_SHORTCUTS.map((t) => ({
      id: t.route,
      label: t.label,
      group: lang === 'es' ? 'Herramientas' : 'Tools',
      route: t.route,
    })),
    ...treeCategories.flatMap((cat) =>
      cat.channels.map((ch) => ({
        id: ch.id,
        label: `${ch.name} (${ch.label})`,
        group: cat.name,
        route: resolveChannelRoute(ch.id),
      })),
    ),
  ];

  const filteredSearch = searchQuery.trim()
    ? searchableItems.filter(
        (item) =>
          item.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.group.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    : searchableItems.slice(0, 8);

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-white flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:flex-col md:w-64 md:shrink-0 bg-[#0F1015] border-r border-[#26282F]">
        {/* Brand */}
        <div className="px-5 py-4 border-b border-[#26282F] flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            aria-label={lang === 'es' ? 'Ir al inicio de la app' : 'Go to app home'}
            title={lang === 'es' ? 'Ir al inicio' : 'Go to Home'}
            className="flex items-center gap-2.5 text-left group cursor-pointer rounded-xl p-1 -m-1 hover:bg-[#14151B] transition-colors"
          >
            <div className="w-9 h-9 rounded-[10px] bg-[#14151B] border border-[#26282F] group-hover:border-[#5b6cf2]/60 flex items-center justify-center shrink-0 transition-colors">
              <GridLogo size={22} />
            </div>
            <div className="min-w-0">
              <div className="text-base font-bold text-white leading-tight group-hover:text-[#A78BFA] transition-colors">Grid</div>
              <div className="text-[11px] text-[#9CA3AF] truncate">Discord Bot Maker</div>
            </div>
          </button>
        </div>

        {/* Active Bot & Discord Account Summary */}
        <div className="px-4 py-3 border-b border-[#26282F]">
          <div className="text-[11px] font-semibold text-[#6B7280] tracking-wider">
            {lang === 'es' ? 'BOT ACTIVO' : 'ACTIVE BOT'}
          </div>
          <div className="mt-1 flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-white truncate">
              {botStatus.botName || (lang === 'es' ? 'Sin bot seleccionado' : 'No bot selected')}
            </span>
            <span
              className={`text-xs font-medium shrink-0 ${
                botStatus.isOnline ? 'text-[#22C55E]' : 'text-[#6B7280]'
              }`}
            >
              {botStatus.isOnline ? (lang === 'es' ? 'En línea' : 'Online') : 'Offline'}
            </span>
          </div>
          {botStatus.discordUsername && (
            <div className="mt-1 text-xs text-[#22D3EE] truncate">
              Discord: {botStatus.discordUsername}
            </div>
          )}
        </div>

        {/* Primary Nav */}
        <nav className="p-3 space-y-1">
          {PRIMARY_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = currentRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => onNavigate(item.route)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#7C5CFF]/15 text-[#A78BFA]'
                    : 'text-[#9CA3AF] hover:text-white hover:bg-[#14151B]'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#7C5CFF]' : ''}`} />
                <span>{lang === 'es' ? item.labelEs : item.labelEn}</span>
              </button>
            );
          })}
        </nav>

        {/* Quick Tools */}
        <div className="px-3 pt-2 pb-4 border-t border-[#26282F] mt-2 flex-1 overflow-y-auto">
          <div className="px-3 py-1.5 text-[11px] font-semibold text-[#6B7280] tracking-wider">
            {lang === 'es' ? 'MÓDULOS' : 'MODULES'}
          </div>
          <div className="space-y-1 mt-1">
            {TOOL_SHORTCUTS.map((tool) => {
              const Icon = tool.icon;
              const active = currentRoute === tool.route;
              return (
                <button
                  key={tool.route}
                  type="button"
                  onClick={() => onNavigate(tool.route)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#1C1E26] text-white'
                      : 'text-[#9CA3AF] hover:text-white hover:bg-[#14151B]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{tool.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Top Bar (3-zone contract) */}
        <header className="h-14 px-4 md:px-6 border-b border-[#26282F] bg-[#0F1015] flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              aria-label={lang === 'es' ? 'Ir al inicio de la app' : 'Go to app home'}
              title={lang === 'es' ? 'Ir al inicio' : 'Go to Home'}
              className="flex items-center gap-2 md:hidden cursor-pointer rounded-lg p-1 -ml-1 hover:bg-[#14151B] transition-colors shrink-0"
            >
              <div className="w-8 h-8 rounded-[9px] bg-[#14151B] border border-[#26282F] hover:border-[#5b6cf2]/60 flex items-center justify-center transition-colors">
                <GridLogo size={18} />
              </div>
              <span className="font-semibold text-base text-white">Grid</span>
            </button>
            {isSubRoute && (
              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className="flex items-center gap-1.5 text-sm font-medium text-[#9CA3AF] hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
                <span className="hidden sm:inline">{lang === 'es' ? 'Volver' : 'Back'}</span>
              </button>
            )}
            <span className="hidden md:inline text-sm font-medium text-[#9CA3AF] truncate">
              {routeTitle(currentRoute, lang)}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label={lang === 'es' ? 'Buscar' : 'Search'}
              className="w-9 h-9 rounded-lg border border-[#26282F] bg-[#14151B] hover:bg-[#1C1E26] text-[#9CA3AF] hover:text-white flex items-center justify-center transition-colors"
            >
              <Search className="w-4 h-4" />
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setBellOpen((prev) => !prev);
                  if (!bellOpen && unreadCount > 0) onMarkAllRead();
                }}
                aria-label={lang === 'es' ? 'Notificaciones' : 'Notifications'}
                className="relative w-9 h-9 rounded-lg border border-[#26282F] bg-[#14151B] hover:bg-[#1C1E26] text-[#9CA3AF] hover:text-white flex items-center justify-center transition-colors"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#7C5CFF] text-[10px] font-bold text-white flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {bellOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-xl border border-[#26282F] bg-[#14151B] shadow-xl z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-[#26282F] flex items-center justify-between">
                    <span className="text-xs font-semibold text-white">
                      {lang === 'es' ? 'Notificaciones' : 'Notifications'}
                    </span>
                    <div className="flex items-center gap-2">
                      {notifications.length > 0 && (
                        <button
                          type="button"
                          onClick={onClearNotifications}
                          className="text-[11px] text-[#9CA3AF] hover:text-white"
                        >
                          {lang === 'es' ? 'Limpiar' : 'Clear'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setBellOpen(false)}
                        className="text-[#9CA3AF] hover:text-white"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-[#26282F]">
                    {notifications.length === 0 ? (
                      <div className="px-4 py-6 text-center text-xs text-[#6B7280]">
                        {lang === 'es' ? 'Sin notificaciones recientes.' : 'No recent notifications.'}
                      </div>
                    ) : (
                      notifications.map((item) => (
                        <div key={item.id} className="px-4 py-3">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-white truncate">
                              {item.title}
                            </span>
                            <span className="text-[10px] text-[#6B7280] tabular-nums shrink-0">
                              {item.timestamp}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-[#9CA3AF]">{item.detail}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => onNavigate('bot_creation')}
              className="px-3.5 py-2 rounded-lg bg-[#7C5CFF] hover:bg-[#6A48F5] text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0"
            >
              {lang === 'es' ? '+ Nuevo bot' : '+ New Bot'}
            </button>
          </div>
        </header>

        {/* Viewport Content */}
        <main className="flex-1 pb-20 md:pb-8 overflow-y-auto">
          <div className="max-w-5xl mx-auto w-full">{children}</div>
        </main>
      </div>

      {/* Mobile Bottom Nav Bar */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-[#0F1015] border-t border-[#26282F] px-2 py-2 flex items-center justify-around z-30">
        {PRIMARY_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = currentRoute === item.route;
          return (
            <button
              key={item.route}
              type="button"
              onClick={() => onNavigate(item.route)}
              className={`flex flex-col items-center gap-1 px-2.5 py-1 rounded-lg transition-colors ${
                active ? 'text-[#7C5CFF]' : 'text-[#6B7280] hover:text-[#9CA3AF]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="text-[10px] font-medium whitespace-nowrap">
                {lang === 'es' ? item.labelEs : item.labelEn}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Orion Floating Bubble */}
      {currentRoute !== 'doubt_assistant' && (
        <OrionBubble
          lang={lang}
          currentRoute={currentRoute}
          bots={bots}
          onOpenFullAssistant={() => onNavigate('doubt_assistant')}
        />
      )}

      {/* Search Modal (Lupa) */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-start justify-center pt-20 px-4"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-[#26282F] bg-[#14151B] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-[#26282F] flex items-center gap-3">
              <Search className="w-4 h-4 text-[#9CA3AF]" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  lang === 'es'
                    ? 'Buscar herramientas, canales o pantallas…'
                    : 'Search tools, channels, or screens…'
                }
                className="flex-1 bg-transparent text-sm text-white placeholder-[#6B7280] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="text-[#9CA3AF] hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-72 overflow-y-auto divide-y divide-[#26282F]">
              {filteredSearch.length === 0 ? (
                <div className="px-4 py-6 text-center text-xs text-[#6B7280]">
                  {lang === 'es' ? 'Sin resultados.' : 'No matches found.'}
                </div>
              ) : (
                filteredSearch.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onNavigate(item.route);
                      setSearchOpen(false);
                      setSearchQuery('');
                    }}
                    className="w-full px-4 py-3 text-left flex items-center justify-between hover:bg-[#1C1E26] transition-colors"
                  >
                    <span className="text-sm text-white font-medium">{item.label}</span>
                    <span className="text-xs text-[#6B7280]">{item.group}</span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function routeTitle(route: AppRoute, lang: Language): string {
  const map: Record<AppRoute, { es: string; en: string }> = {
    splash: { es: 'Grid', en: 'Grid' },
    grid_origin_loading: { es: 'Grid', en: 'Grid' },
    dashboard: { es: 'Panel principal', en: 'Bot Overview' },
    bot_creation: { es: 'Proyectos · Nuevo bot', en: 'Projects · Bot Launch' },
    tool_library: { es: 'The Tree · Biblioteca de herramientas', en: 'The Tree · Tool Library' },
    doubt_assistant: { es: 'Orión y Notas', en: 'Orion & Notes' },
    settings: { es: 'Ajustes', en: 'Settings' },
    live_console: { es: 'Consola en vivo', en: 'Live Console' },
    auto_mod: { es: 'AutoMod', en: 'AutoMod' },
    command_builder: { es: 'Constructor de comandos', en: 'Command Builder' },
    stats_dashboard: { es: 'Estadísticas del bot', en: 'Bot Statistics' },
    music_player: { es: 'Reproductor de música', en: 'Music Player' },
  };
  return map[route][lang];
}
