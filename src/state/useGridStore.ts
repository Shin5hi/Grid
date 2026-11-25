import { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  ActivityDataPoint,
  AutoModConfig,
  BotCommand,
  BotProfile,
  BotSpecialization,
  BotStats,
  BotStatus,
  ChannelPermission,
  ChatMessage,
  DiscordAccount,
  Language,
  LogEntry,
  LogLevel,
  MusicPlayerState,
  NoteItem,
  NotificationItem,
  Track,
  TreeCategory,
  TreeChannel,
} from '../types/grid';

const STORAGE_KEYS = {
  BOTS: 'grid.bots.v2',
  ACTIVE_BOT_ID: 'grid.active_bot_id.v2',
  COMMANDS: 'grid.commands.v2',
  AUTOMOD: 'grid.automod.v2',
  MUSIC: 'grid.music.v2',
  LOGS: 'grid.logs.v2',
  CHAT: 'grid.orion_chat.v2',
  NOTES: 'grid.notes.v2',
  CUSTOM_CHANNELS: 'grid.custom_channels.v2',
  NOTIFICATIONS: 'grid.notifications.v2',
  LANG: 'grid.lang.v2',
  DISCORD_ACCOUNT: 'grid.discord_account.v2',
} as const;

const DEFAULT_AUTOMOD_CONFIG: AutoModConfig = {
  toxicityFilterEnabled: false,
  toxicitySensitivity: 0.7,
  toxicityAction: 'DELETE',
  linkBlockingEnabled: false,
  allowWhitelistedLinks: true,
  spamProtectionEnabled: false,
  spamMessageThreshold: 5,
  spamWindowSeconds: 10,
  spamMuteDurationMinutes: 5,
};

const DEFAULT_MUSIC_STATE: MusicPlayerState = {
  playbackState: 'STOPPED',
  currentTrack: null,
  progressSeconds: 0,
  queue: [],
};

const DEFAULT_ACTIVITY_DATA: ActivityDataPoint[] = [
  { label: 'Mon', value: 120 },
  { label: 'Tue', value: 185 },
  { label: 'Wed', value: 142 },
  { label: 'Thu', value: 230 },
  { label: 'Fri', value: 198 },
  { label: 'Sat', value: 310 },
  { label: 'Sun', value: 265 },
];

const SPECIALIZATION_METRICS: Record<
  BotSpecialization,
  { servers: number; members: number; ping: number; activityBoost: number }
> = {
  moderation: { servers: 4, members: 480, ping: 36, activityBoost: 40 },
  music: { servers: 3, members: 310, ping: 28, activityBoost: 55 },
  community: { servers: 5, members: 620, ping: 34, activityBoost: 30 },
  all_in_one: { servers: 8, members: 1240, ping: 32, activityBoost: 85 },
};

export const BASE_TREE_CATEGORIES: TreeCategory[] = [
  {
    id: 'inbox',
    name: '00. INBOX & CAPTURE',
    accentColor: '#7C5CFF',
    initiallyExpanded: true,
    count: 12,
    channels: [
      { id: 'token-connect', name: 'token-connect', type: 'TEXT', label: 'Quick Capture', icon: 'Q' },
      { id: 'grid-origin', name: 'grid-origin', type: 'VOICE', label: 'Inbox Zero', icon: 'Z' },
    ],
  },
  {
    id: 'organize',
    name: '01. ORGANIZE',
    accentColor: '#5B8DEF',
    count: 24,
    channels: [
      { id: 'notes-hub', name: 'notes-hub', type: 'TEXT', label: 'Knowledge Management', count: 8, icon: 'K' },
      { id: 'obsidian', name: 'obsidian', type: 'TEXT', label: 'Obsidian', icon: 'O' },
      { id: 'notion', name: 'notion', type: 'TEXT', label: 'Notion', icon: 'N' },
      { id: 'logseq', name: 'logseq', type: 'TEXT', label: 'Logseq', icon: 'L' },
      { id: 'roam', name: 'roam', type: 'TEXT', label: 'Roam Research', icon: 'R' },
      { id: 'anytype', name: 'anytype', type: 'TEXT', label: 'Anytype', icon: 'A' },
      { id: 'auto-mod', name: 'auto-mod', type: 'TEXT', label: 'Task Management', count: 7, icon: 'T' },
      { id: 'auto-ban', name: 'auto-ban', type: 'TEXT', isPro: true, label: 'File Management', count: 9, icon: 'F' },
    ],
  },
  {
    id: 'create',
    name: '02. CREATE',
    accentColor: '#57F287',
    count: 32,
    channels: [
      { id: 'chat-ai', name: 'chat-ai', type: 'TEXT', label: 'Content Creation', count: 12, icon: 'C' },
      { id: 'summaries', name: 'summaries', type: 'ANNOUNCEMENT', isPro: true, label: 'Design & Visuals', count: 10, icon: 'D' },
      { id: 'writing', name: 'writing', type: 'TEXT', label: 'Writing', count: 6, icon: 'W' },
      { id: 'audio-notes', name: 'audio-notes', type: 'VOICE', label: 'Audio & Music', count: 4, icon: 'M' },
    ],
  },
  {
    id: 'automate',
    name: '03. AUTOMATE',
    accentColor: '#EB459E',
    count: 18,
    channels: [
      { id: 'orion-assistant', name: 'orion-assistant', type: 'STAGE', isPro: true, label: 'Automation Tools', count: 7, icon: 'A' },
      { id: 'music-player', name: 'music-player', type: 'VOICE', label: 'Integrations', count: 6, icon: 'I' },
      { id: 'scripts', name: 'scripts', type: 'TEXT', label: 'Scripting', count: 5, icon: 'S' },
    ],
  },
  {
    id: 'develop',
    name: '04. DEVELOP',
    accentColor: '#3BA55D',
    count: 26,
    channels: [
      { id: 'stats-dashboard', name: 'stats-dashboard', type: 'TEXT', isPro: true, label: 'Code Editors', count: 8, icon: 'E' },
      { id: 'playlists', name: 'playlists', type: 'VOICE', label: 'Frameworks', count: 7, icon: 'F' },
      { id: 'devtools', name: 'devtools', type: 'TEXT', label: 'Dev Tools', count: 11, icon: 'T' },
    ],
  },
  {
    id: 'archive',
    name: '99. ARCHIVE',
    accentColor: '#6B7280',
    count: 4,
    channels: [
      { id: 'settings', name: 'settings', type: 'TEXT', label: 'Archive', icon: 'A' },
    ],
  },
];

function formatTimestamp(date: Date = new Date()): string {
  const pad = (n: number, len = 2) => String(n).padStart(len, '0');
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}.${pad(date.getMilliseconds(), 3)}`;
}

function formatShortTime(date: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function saveToStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export function generateOrionResponse(query: string, lang: Language): string {
  const q = query.toLowerCase();
  if (q.includes('command') || q.includes('comando') || q.includes('slash')) {
    return lang === 'es'
      ? 'Abre **Command Builder**. Define nombre → tipo de respuesta (Texto, Embed, Meme) → contenido. Soporta prefijos y comandos slash.'
      : 'Open **Command Builder**. Define name → options → response. Supports strings, ints, bools, users, channels, and roles.';
  }
  if (q.includes('mod') || q.includes('ban') || q.includes('mute') || q.includes('spam')) {
    return lang === 'es'
      ? '**AutoMod** → Filtro de toxicidad con sensibilidad ajustable y acciones (Advertir → Eliminar → Silenciar → Banear). Recuerda activar el Message Content Intent.'
      : '**AutoMod** → Gemini-powered filter. Set sensitivity and actions (warn → delete → mute → ban). Enable Message Content Intent if needed.';
  }
  if (q.includes('music') || q.includes('música') || q.includes('musica') || q.includes('song') || q.includes('play')) {
    return lang === 'es'
      ? '**Reproductor de Música**: añade pistas por URL o nombre, controla la cola y alterna reproducción, pausa o salto.'
      : '**Music Player**: queue tracks by URL or name, control play, pause, stop, and skip in real time.';
  }
  if (q.includes('deploy') || q.includes('host') || q.includes('launch') || q.includes('bot') || q.includes('crear')) {
    return lang === 'es'
      ? '1. Proyectos → ingresa nombre, ID de aplicación y Token\n2. Elige especialización (Moderación, Música, Comunidad o Todo en uno)\n3. Despliega y observa cómo cambian los contadores y The Tree.'
      : '1. Projects → add name, Application ID, and Token\n2. Pick a specialization\n3. Deploy to update counters and The Tree.';
  }
  if (q.includes('token') || q.includes('connect') || q.includes('portal')) {
    return lang === 'es'
      ? 'Ve a Discord Developer Portal → Bot → Restablecer token. Grid valida el formato localmente y no guarda el token.'
      : 'Open Discord Developer Portal → Bot → Reset Token. Grid validates format locally and never persists your raw token.';
  }
  if (q.includes('canal') || q.includes('tree') || q.includes('árbol') || q.includes('arbol')) {
    return lang === 'es'
      ? 'En **The Tree** puedes explorar categorías, buscar herramientas o pulsar **+ Nuevo canal** para añadir canales con emoji, mayúsculas/minúsculas y permisos.'
      : 'In **The Tree**, browse collapsible categories, filter tools, or create custom channels with emoji, casing, and permissions.';
  }
  if (q.includes('nota') || q.includes('note')) {
    return lang === 'es'
      ? 'Usa la pestaña **Notas** para guardar recordatorios de desarrollo, ideas de comandos o tareas de tu servidor.'
      : 'Use the **Notes** tab to store bot setup reminders, command ideas, and server checklists.';
  }
  if (q.includes('help') || q.includes('ayuda') || q.includes('qué puedes') || q.includes('que puedes')) {
    return lang === 'es'
      ? 'Puedo ayudarte con: comandos, AutoMod, música, despliegue de bots, The Tree y notas. Sin conexión con la IA: respondo en modo básico.'
      : 'I cover: commands, moderation, music, deploy, The Tree, analytics, and notes. Offline basic mode active.';
  }
  return lang === 'es'
    ? 'Configuración de bot · Comandos · AutoMod · Música · The Tree · Notas — elige un tema o pregúntame directamente.'
    : 'Bot setup · Commands · Moderation · Music · Analytics · Notes — pick a topic or ask directly.';
}

export function useGridStore() {
  const [lang] = useState<Language>('en');
  const [bots, setBots] = useState<BotProfile[]>(() => loadFromStorage(STORAGE_KEYS.BOTS, []));
  const [activeBotId, setActiveBotId] = useState<string | null>(() =>
    loadFromStorage(STORAGE_KEYS.ACTIVE_BOT_ID, null),
  );
  const [commands, setCommands] = useState<BotCommand[]>(() =>
    loadFromStorage(STORAGE_KEYS.COMMANDS, []),
  );
  const [autoModConfig, setAutoModConfig] = useState<AutoModConfig>(() =>
    loadFromStorage(STORAGE_KEYS.AUTOMOD, DEFAULT_AUTOMOD_CONFIG),
  );
  const [musicState, setMusicState] = useState<MusicPlayerState>(() =>
    loadFromStorage(STORAGE_KEYS.MUSIC, DEFAULT_MUSIC_STATE),
  );
  const [logs, setLogs] = useState<LogEntry[]>(() => loadFromStorage(STORAGE_KEYS.LOGS, []));
  const [isConsoleConnected, setIsConsoleConnected] = useState<boolean>(false);
  const [autoScroll, setAutoScroll] = useState<boolean>(true);
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    loadFromStorage(STORAGE_KEYS.CHAT, [
      {
        id: 'orion-welcome',
        role: 'ASSISTANT',
        content: 'Orion online. Offline basic mode active. Ask me anything about your bot. ⚡',
        timestamp: Date.now(),
      },
    ]),
  );
  const [notes, setNotes] = useState<NoteItem[]>(() =>
    loadFromStorage(STORAGE_KEYS.NOTES, [
      {
        id: 'note-1',
        title: 'Launch checklist',
        content: '1. Create application in Discord Developer Portal\n2. Enable Message Content Intent if using AutoMod\n3. Configure starter commands in Command Builder',
        updatedAt: Date.now(),
      },
    ]),
  );
  const [customChannelsByCat, setCustomChannelsByCat] = useState<Record<string, TreeChannel[]>>(() =>
    loadFromStorage(STORAGE_KEYS.CUSTOM_CHANNELS, {}),
  );
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    loadFromStorage(STORAGE_KEYS.NOTIFICATIONS, []),
  );
  const [discordAccount, setDiscordAccount] = useState<DiscordAccount>(() =>
    loadFromStorage(STORAGE_KEYS.DISCORD_ACCOUNT, {
      username: '',
      contact: '',
      verified: false,
      discordId: '',
    }),
  );
  const [authSessionToken, setAuthSessionToken] = useState<string>('');

  useEffect(() => saveToStorage(STORAGE_KEYS.LANG, lang), [lang]);
  useEffect(() => saveToStorage(STORAGE_KEYS.BOTS, bots), [bots]);
  useEffect(() => saveToStorage(STORAGE_KEYS.ACTIVE_BOT_ID, activeBotId), [activeBotId]);
  useEffect(() => saveToStorage(STORAGE_KEYS.COMMANDS, commands), [commands]);
  useEffect(() => saveToStorage(STORAGE_KEYS.AUTOMOD, autoModConfig), [autoModConfig]);
  useEffect(() => saveToStorage(STORAGE_KEYS.MUSIC, musicState), [musicState]);
  useEffect(() => saveToStorage(STORAGE_KEYS.LOGS, logs), [logs]);
  useEffect(() => saveToStorage(STORAGE_KEYS.CHAT, messages), [messages]);
  useEffect(() => saveToStorage(STORAGE_KEYS.NOTES, notes), [notes]);
  useEffect(() => saveToStorage(STORAGE_KEYS.CUSTOM_CHANNELS, customChannelsByCat), [customChannelsByCat]);
  useEffect(() => saveToStorage(STORAGE_KEYS.NOTIFICATIONS, notifications), [notifications]);
  useEffect(() => saveToStorage(STORAGE_KEYS.DISCORD_ACCOUNT, discordAccount), [discordAccount]);

  const activeBot = useMemo(
    () => bots.find((b) => b.id === activeBotId) ?? bots[0] ?? null,
    [bots, activeBotId],
  );

  const botStatus: BotStatus = useMemo(() => {
    const hasDiscordUser =
      discordAccount.username.trim().length > 0 && Boolean(discordAccount.verified);
    if (!activeBot) {
      return {
        isOnline: false,
        botName: '',
        serverCount: 0,
        memberCount: 0,
        uptimeFormatted: '-',
        ping: 0,
        isLoggedIn: hasDiscordUser,
        avatarUrl: '',
        username: discordAccount.username,
        discordUsername: discordAccount.username,
        discordContact: discordAccount.contact,
        discordVerified: Boolean(discordAccount.verified),
      };
    }
    return {
      isOnline: activeBot.isOnline,
      botName: activeBot.botName,
      serverCount: activeBot.serverCount,
      memberCount: activeBot.memberCount,
      uptimeFormatted: activeBot.uptimeFormatted,
      ping: activeBot.ping,
      isLoggedIn: hasDiscordUser,
      avatarUrl: '',
      username: discordAccount.username || activeBot.botName,
      discordUsername: discordAccount.username,
      discordContact: discordAccount.contact,
      discordVerified: Boolean(discordAccount.verified),
      specialization: activeBot.specialization,
      applicationId: activeBot.applicationId,
      messageContentIntent: activeBot.messageContentIntent,
    };
  }, [activeBot, discordAccount]);

  const pushNotification = useCallback((title: string, detail: string) => {
    setNotifications((prev) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title,
        detail,
        timestamp: formatShortTime(),
        read: false,
      },
      ...prev.slice(0, 19),
    ]);
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  const appendLog = useCallback((level: LogLevel, source: string, message: string) => {
    setLogs((prev) => {
      const nextId = prev.length > 0 ? prev[prev.length - 1].id + 1 : 0;
      const entry: LogEntry = {
        id: nextId,
        timestamp: formatTimestamp(),
        level,
        source,
        message,
      };
      return [...prev, entry].slice(-250);
    });
  }, []);

  const clearLogs = useCallback(() => {
    setLogs([]);
  }, []);

  const saveDiscordAccount = useCallback(
    (payload: {
      username: string;
      contact: string;
      verified: boolean;
      discordId?: string;
      sessionToken?: string;
    }) => {
      const cleanedUser = payload.username.trim();
      const normalizedUser = cleanedUser
        ? cleanedUser.startsWith('@')
          ? cleanedUser
          : `@${cleanedUser}`
        : '';
      const cleanedContact = payload.contact.trim();
      setDiscordAccount({
        username: normalizedUser,
        contact: cleanedContact,
        verified: Boolean(payload.verified),
        discordId: payload.discordId || '',
      });
      if (payload.sessionToken) {
        setAuthSessionToken(payload.sessionToken);
      }
      if (normalizedUser && payload.verified) {
        appendLog('INFO', 'auth', `Verified official Discord account connected: ${normalizedUser}`);
        pushNotification(
          lang === 'es' ? 'Cuenta Discord verificada' : 'Verified Discord account',
          normalizedUser,
        );
      }
    },
    [appendLog, lang, pushNotification],
  );

  const toggleConsoleConnection = useCallback(() => {
    setIsConsoleConnected((prev) => {
      const next = !prev;
      if (next) {
        appendLog('SYSTEM', 'server', 'Connected to log stream. Awaiting bot events');
      } else {
        appendLog('SYSTEM', 'server', 'Disconnected from log stream.');
      }
      return next;
    });
  }, [appendLog]);

  const toggleAutoScroll = useCallback(() => {
    setAutoScroll((prev) => !prev);
  }, []);

  const deployBot = useCallback(
    (payload: {
      token: string;
      botName: string;
      applicationId: string;
      specialization: BotSpecialization;
      messageContentIntent: boolean;
    }) => {
      const trimmed = payload.botName.trim();
      const spec = SPECIALIZATION_METRICS[payload.specialization];
      const newBot: BotProfile = {
        id: `bot-${Date.now()}`,
        botName: trimmed,
        applicationId: payload.applicationId.trim(),
        specialization: payload.specialization,
        messageContentIntent: payload.messageContentIntent,
        isOnline: true,
        serverCount: spec.servers,
        memberCount: spec.members,
        uptimeFormatted: '1m',
        ping: spec.ping,
        createdAt: Date.now(),
      };
      setBots((prev) => [newBot, ...prev]);
      setActiveBotId(newBot.id);
      setIsConsoleConnected(true);
      appendLog(
        'SYSTEM',
        'deployer',
        `Deployment initiated bot=${trimmed} specialization=${payload.specialization} region=us-east-1`,
      );
      appendLog('INFO', 'bot', `'${trimmed}' is now online (token not stored by Grid).`);
      pushNotification(
        lang === 'es' ? `Bot desplegado: ${trimmed}` : `Bot deployed: ${trimmed}`,
        lang === 'es'
          ? `Especialización ${payload.specialization} · ${spec.servers} servidores`
          : `${payload.specialization} specialization · ${spec.servers} servers`,
      );
    },
    [appendLog, lang, pushNotification],
  );

  const selectBot = useCallback(
    (botId: string) => {
      setActiveBotId(botId);
      const found = bots.find((b) => b.id === botId);
      if (found) {
        appendLog('INFO', 'grid', `Switched active workspace bot to '${found.botName}'.`);
      }
    },
    [appendLog, bots],
  );

  const deleteBot = useCallback(
    (botId: string) => {
      setBots((prev) => {
        const next = prev.filter((b) => b.id !== botId);
        if (activeBotId === botId) {
          setActiveBotId(next[0]?.id ?? null);
        }
        return next;
      });
      appendLog('WARN', 'grid', `Removed bot instance ${botId}.`);
    },
    [activeBotId, appendLog],
  );

  const toggleBotOnline = useCallback(() => {
    if (!activeBot) return;
    const nextOnline = !activeBot.isOnline;
    const spec = SPECIALIZATION_METRICS[activeBot.specialization];
    setBots((prev) =>
      prev.map((b) =>
        b.id === activeBot.id
          ? {
              ...b,
              isOnline: nextOnline,
              ping: nextOnline ? spec.ping : 0,
              uptimeFormatted: nextOnline ? '1m' : '-',
            }
          : b,
      ),
    );
    appendLog(
      nextOnline ? 'INFO' : 'WARN',
      'bot',
      nextOnline
        ? `'${activeBot.botName}' reconnected to Discord gateway.`
        : `'${activeBot.botName}' went offline.`,
    );
  }, [activeBot, appendLog]);

  // Command Builder actions
  const saveCommand = useCallback(
    (command: BotCommand, originalName?: string) => {
      setCommands((prev) => {
        if (originalName) {
          return prev.map((c) => (c.name === originalName ? command : c));
        }
        const exists = prev.some((c) => c.name === command.name);
        if (exists) {
          return prev.map((c) => (c.name === command.name ? command : c));
        }
        return [...prev, command];
      });
      appendLog('SYSTEM', 'commands', `Command '/${command.name}' saved type=${command.responseType}`);
      pushNotification(
        lang === 'es' ? `Comando /${command.name}` : `Command /${command.name}`,
        `Tipo ${command.responseType}`,
      );
    },
    [appendLog, lang, pushNotification],
  );

  const deleteCommand = useCallback(
    (command: BotCommand) => {
      setCommands((prev) => prev.filter((c) => c.name !== command.name));
      appendLog('SYSTEM', 'commands', `Command '/${command.name}' deleted`);
    },
    [appendLog],
  );

  const saveCommandsToCloud = useCallback(
    (list: BotCommand[]) => {
      setCommands(list);
      appendLog(
        'SYSTEM',
        'commands',
        `Synced ${list.length} command${list.length === 1 ? '' : 's'} to cloud.`,
      );
      pushNotification(
        lang === 'es' ? 'Comandos sincronizados' : 'Commands synced',
        `${list.length} ${lang === 'es' ? 'comandos guardados' : 'commands saved'}`,
      );
    },
    [appendLog, lang, pushNotification],
  );

  // AutoMod actions
  const updateAutoModConfig = useCallback((next: AutoModConfig) => {
    setAutoModConfig(next);
  }, []);

  const deployAutoModConfig = useCallback(
    (config: AutoModConfig) => {
      setAutoModConfig(config);
      appendLog('SYSTEM', 'automod', 'AutoMod config updated');
      pushNotification(
        'AutoMod',
        lang === 'es' ? 'Reglas de moderación desplegadas' : 'Moderation rules deployed',
      );
    },
    [appendLog, lang, pushNotification],
  );

  // Custom channels in The Tree ("Nuevo canal")
  const addCustomChannel = useCallback(
    (params: {
      categoryId: string;
      name: string;
      emoji: string;
      uppercase: boolean;
      permission: ChannelPermission;
    }) => {
      const formattedName = params.uppercase
        ? params.name.trim().toUpperCase().replace(/\s+/g, '-')
        : params.name.trim().toLowerCase().replace(/\s+/g, '-');
      const newChannel: TreeChannel = {
        id: `custom-${Date.now()}`,
        name: formattedName,
        label: formattedName,
        type: 'TEXT',
        icon: params.emoji.trim() || '#',
        count: 1,
        permission: params.permission,
        isCustom: true,
      };
      setCustomChannelsByCat((prev) => ({
        ...prev,
        [params.categoryId]: [...(prev[params.categoryId] ?? []), newChannel],
      }));
      appendLog('INFO', 'tree', `Created channel '${formattedName}' (${params.permission})`);
      pushNotification(
        lang === 'es' ? `Canal creado: ${formattedName}` : `Channel created: ${formattedName}`,
        `${params.permission}`,
      );
    },
    [appendLog, lang, pushNotification],
  );

  // Tree categories dynamically reflect active bot specialization + custom channels + live counts
  const treeCategories: TreeCategory[] = useMemo(() => {
    const spec = activeBot?.specialization;
    return BASE_TREE_CATEGORIES.map((cat) => {
      const custom = customChannelsByCat[cat.id] ?? [];
      let boost = 0;
      if (spec === 'moderation' && cat.id === 'organize') boost = 6;
      if (spec === 'music' && (cat.id === 'create' || cat.id === 'automate')) boost = 5;
      if (spec === 'community' && (cat.id === 'create' || cat.id === 'inbox')) boost = 4;
      if (spec === 'all_in_one') boost = 8;

      const updatedChannels = cat.channels.map((ch) => {
        if (ch.id === 'notes-hub') return { ...ch, count: notes.length };
        if (ch.id === 'devtools') return { ...ch, count: (ch.count ?? 0) + commands.length };
        if (ch.id === 'auto-mod' && autoModConfig.toxicityFilterEnabled) {
          return { ...ch, count: (ch.count ?? 0) + 1 };
        }
        return ch;
      });

      return {
        ...cat,
        count: cat.count + boost + custom.length,
        channels: [...updatedChannels, ...custom],
      };
    });
  }, [activeBot, autoModConfig.toxicityFilterEnabled, commands.length, customChannelsByCat, notes.length]);

  // Music Player timer
  useEffect(() => {
    if (musicState.playbackState !== 'PLAYING' || !musicState.currentTrack) return;
    const timer = window.setInterval(() => {
      setMusicState((prev) => {
        if (prev.playbackState !== 'PLAYING' || !prev.currentTrack) return prev;
        const nextProgress = prev.progressSeconds + 1;
        if (nextProgress >= prev.currentTrack.durationSeconds) {
          if (prev.queue.length > 0) {
            const [nextTrack, ...rest] = prev.queue;
            return {
              playbackState: 'PLAYING',
              currentTrack: nextTrack,
              progressSeconds: 0,
              queue: rest,
            };
          }
          return {
            playbackState: 'STOPPED',
            currentTrack: prev.currentTrack,
            progressSeconds: 0,
            queue: [],
          };
        }
        return { ...prev, progressSeconds: nextProgress };
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [musicState.playbackState, musicState.currentTrack]);

  const musicPlay = useCallback(() => {
    setMusicState((prev) => {
      if (!prev.currentTrack && prev.queue.length === 0) return prev;
      if (!prev.currentTrack && prev.queue.length > 0) {
        const [first, ...rest] = prev.queue;
        return { playbackState: 'PLAYING', currentTrack: first, progressSeconds: 0, queue: rest };
      }
      return { ...prev, playbackState: 'PLAYING' };
    });
    appendLog('INFO', 'music', 'Play command sent action=play');
  }, [appendLog]);

  const musicPause = useCallback(() => {
    setMusicState((prev) => ({ ...prev, playbackState: 'PAUSED' }));
    appendLog('INFO', 'music', 'Playback paused');
  }, [appendLog]);

  const musicStop = useCallback(() => {
    setMusicState((prev) => ({ ...prev, playbackState: 'STOPPED', progressSeconds: 0 }));
    appendLog('INFO', 'music', 'Playback stopped');
  }, [appendLog]);

  const musicSkip = useCallback(() => {
    setMusicState((prev) => {
      if (prev.queue.length > 0) {
        const [nextTrack, ...rest] = prev.queue;
        return { playbackState: 'PLAYING', currentTrack: nextTrack, progressSeconds: 0, queue: rest };
      }
      return { playbackState: 'STOPPED', currentTrack: null, progressSeconds: 0, queue: [] };
    });
    appendLog('INFO', 'music', 'Skipped to next track');
  }, [appendLog]);

  const musicAddTrack = useCallback(
    (query: string) => {
      const cleaned = query.trim();
      if (!cleaned) return;
      const isUrl = cleaned.startsWith('http://') || cleaned.startsWith('https://');
      const emojis = ['🎵', '🎶', '🎧', '🎸', '🎹'];
      const newTrack: Track = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: isUrl ? cleaned.split('/').pop()?.replace(/[-_]/g, ' ') || cleaned : cleaned,
        artist: isUrl ? 'Stream Source' : 'Requested Track',
        durationSeconds: 195,
        url: isUrl ? cleaned : '',
        thumbnailEmoji: emojis[Math.floor(Math.random() * emojis.length)],
      };

      setMusicState((prev) => {
        if (!prev.currentTrack) {
          return { playbackState: 'PLAYING', currentTrack: newTrack, progressSeconds: 0, queue: prev.queue };
        }
        return { ...prev, queue: [...prev.queue, newTrack] };
      });
      appendLog('INFO', 'music', `Track added to queue "${newTrack.title}"`);
    },
    [appendLog],
  );

  // Notes CRUD
  const addNote = useCallback(
    (title: string, content: string) => {
      const item: NoteItem = {
        id: `note-${Date.now()}`,
        title: title.trim() || (lang === 'es' ? 'Nota sin título' : 'Untitled note'),
        content: content.trim(),
        updatedAt: Date.now(),
      };
      setNotes((prev) => [item, ...prev]);
      pushNotification(
        lang === 'es' ? 'Nota guardada' : 'Note saved',
        item.title,
      );
    },
    [lang, pushNotification],
  );

  const deleteNote = useCallback((id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  }, []);

  // Orion Assistant chat
  const addChatMessage = useCallback((message: ChatMessage) => {
    setMessages((prev) => [...prev, message]);
  }, []);

  const resetAllDemoData = useCallback(() => {
    setBots([]);
    setActiveBotId(null);
    setCommands([]);
    setAutoModConfig(DEFAULT_AUTOMOD_CONFIG);
    setMusicState(DEFAULT_MUSIC_STATE);
    setLogs([]);
    setCustomChannelsByCat({});
    setNotifications([]);
  }, []);

  const activityData = useMemo(() => {
    const boost = activeBot ? SPECIALIZATION_METRICS[activeBot.specialization].activityBoost : 0;
    return DEFAULT_ACTIVITY_DATA.map((pt, idx) => ({
      ...pt,
      value: pt.value + boost + commands.length * (idx + 2),
    }));
  }, [activeBot, commands.length]);

  const botStats: BotStats = {
    totalServers: botStatus.serverCount,
    totalUsers: botStatus.memberCount,
    activeCommands: commands.length,
    uptimeFormatted: botStatus.uptimeFormatted,
  };

  return {
    lang,
    discordAccount,
    authSessionToken,
    bots,
    activeBot,
    botStatus,
    commands,
    autoModConfig,
    musicState,
    logs,
    isConsoleConnected,
    autoScroll,
    messages,
    notes,
    treeCategories,
    notifications,
    botStats,
    activityData,
    saveDiscordAccount,
    deployBot,
    selectBot,
    deleteBot,
    toggleBotOnline,
    saveCommand,
    deleteCommand,
    saveCommandsToCloud,
    updateAutoModConfig,
    deployAutoModConfig,
    addCustomChannel,
    appendLog,
    clearLogs,
    toggleConsoleConnection,
    toggleAutoScroll,
    musicPlay,
    musicPause,
    musicStop,
    musicSkip,
    musicAddTrack,
    addNote,
    deleteNote,
    addChatMessage,
    markAllNotificationsRead,
    clearNotifications,
    resetAllDemoData,
  };
}
