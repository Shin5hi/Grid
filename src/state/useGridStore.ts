import { useCallback, useEffect, useState } from 'react';
import type {
  ActivityDataPoint,
  AutoModConfig,
  BotCommand,
  BotStats,
  BotStatus,
  ChatMessage,
  LogEntry,
  LogLevel,
  MusicPlayerState,
  Track,
} from '../types/grid';

const STORAGE_KEYS = {
  BOT_STATUS: 'grid.bot_status.v1',
  COMMANDS: 'grid.commands.v1',
  AUTOMOD: 'grid.automod.v1',
  MUSIC: 'grid.music.v1',
  LOGS: 'grid.logs.v1',
  CHAT: 'grid.orion_chat.v1',
} as const;

const DEFAULT_BOT_STATUS: BotStatus = {
  isOnline: false,
  botName: '',
  serverCount: 0,
  memberCount: 0,
  uptimeFormatted: '-',
  ping: 0,
  isLoggedIn: false,
  avatarUrl: '',
  username: '',
};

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

const INITIAL_ASSISTANT_MESSAGES: ChatMessage[] = [
  {
    id: 'orion-welcome',
    role: 'ASSISTANT',
    content: 'Orion online. Ask me anything about your bot. ⚡',
    timestamp: Date.now(),
  },
];

function formatTimestamp(date: Date = new Date()): string {
  const pad = (n: number, len = 2) => String(n).padStart(len, '0');
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}.${pad(date.getMilliseconds(), 3)}`;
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
    // Ignore storage quota errors in ephemeral environments
  }
}

export function generateOrionResponse(query: string): string {
  const lowerQuery = query.toLowerCase();
  if (lowerQuery.includes('command') || lowerQuery.includes('slash')) {
    return 'Open **Command Builder**. Define name → options → response. Supports strings, ints, bools, users, channels, roles.';
  }
  if (lowerQuery.includes('mod') || lowerQuery.includes('ban') || lowerQuery.includes('mute')) {
    return '**AutoMod** → Gemini-powered filter. Set sensitivity, actions (warn → delete → mute → ban). Whitelist trusted roles in settings.';
  }
  if (lowerQuery.includes('music') || lowerQuery.includes('song') || lowerQuery.includes('play')) {
    return '**Music Player**: YouTube, Spotify, SoundCloud. Queue, vote-skip, 24/7 radio. Needs Voice Connect permission.';
  }
  if (lowerQuery.includes('deploy') || lowerQuery.includes('host') || lowerQuery.includes('launch')) {
    return '1. Token Connect → add token\n2. Tool Library → configure\n3. Quick Deploy → push\nBot stays online 24/7.';
  }
  if (lowerQuery.includes('token') || lowerQuery.includes('connect')) {
    return '**Launch & Deploy → Token Connect**. Stored via local session state. Compromised? Regenerate in Discord Dev Portal immediately.';
  }
  if (lowerQuery.includes('welcome') || lowerQuery.includes('greet')) {
    return '**Welcome System**: custom join messages. Supports {user}, {server}, {count} placeholders. Embed-ready.';
  }
  if (lowerQuery.includes('status') || lowerQuery.includes('online')) {
    return 'Status: Active. 3 blocks. Need logs?';
  }
  if (lowerQuery.includes('help') || lowerQuery.includes('what can')) {
    return 'I cover: commands, moderation, music, deploy, analytics, config. Just ask.';
  }
  return 'Bot setup · Commands · Moderation · Music · Analytics · Config — pick a topic or ask directly.';
}

export function useGridStore() {
  const [botStatus, setBotStatus] = useState<BotStatus>(() =>
    loadFromStorage(STORAGE_KEYS.BOT_STATUS, DEFAULT_BOT_STATUS),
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
  const [logs, setLogs] = useState<LogEntry[]>(() =>
    loadFromStorage(STORAGE_KEYS.LOGS, []),
  );
  const [isConsoleConnected, setIsConsoleConnected] = useState<boolean>(false);
  const [autoScroll, setAutoScroll] = useState<boolean>(true);
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    loadFromStorage(STORAGE_KEYS.CHAT, INITIAL_ASSISTANT_MESSAGES),
  );

  // Sync changes to localStorage
  useEffect(() => saveToStorage(STORAGE_KEYS.BOT_STATUS, botStatus), [botStatus]);
  useEffect(() => saveToStorage(STORAGE_KEYS.COMMANDS, commands), [commands]);
  useEffect(() => saveToStorage(STORAGE_KEYS.AUTOMOD, autoModConfig), [autoModConfig]);
  useEffect(() => saveToStorage(STORAGE_KEYS.MUSIC, musicState), [musicState]);
  useEffect(() => saveToStorage(STORAGE_KEYS.LOGS, logs), [logs]);
  useEffect(() => saveToStorage(STORAGE_KEYS.CHAT, messages), [messages]);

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

  // Bot Launch / Deployment
  const deployBot = useCallback(
    (_token: string, botName: string) => {
      const trimmed = botName.trim();
      setBotStatus({
        isOnline: true,
        botName: trimmed,
        serverCount: 1,
        memberCount: 24,
        uptimeFormatted: '0m',
        ping: 42,
        isLoggedIn: true,
        avatarUrl: '',
        username: trimmed,
      });
      setIsConsoleConnected(true);
      appendLog(
        'SYSTEM',
        'deployer',
        `Deployment initiated bot=${trimmed} region=us-east-1`,
      );
      appendLog('INFO', 'bot', `'${trimmed}' is now online and listening for commands.`);
    },
    [appendLog],
  );

  const toggleBotOnline = useCallback(() => {
    setBotStatus((prev) => {
      if (!prev.botName) return prev;
      const nextOnline = !prev.isOnline;
      appendLog(
        nextOnline ? 'INFO' : 'WARN',
        'bot',
        nextOnline
          ? `'${prev.botName}' reconnected to Discord gateway.`
          : `'${prev.botName}' went offline.`,
      );
      return {
        ...prev,
        isOnline: nextOnline,
        ping: nextOnline ? 42 : 0,
        uptimeFormatted: nextOnline ? '1m' : '-',
      };
    });
  }, [appendLog]);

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
      appendLog(
        'SYSTEM',
        'commands',
        `Command '/${command.name}' saved type=${command.responseType}`,
      );
    },
    [appendLog],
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
    },
    [appendLog],
  );

  // AutoMod actions
  const updateAutoModConfig = useCallback((next: AutoModConfig) => {
    setAutoModConfig(next);
  }, []);

  const deployAutoModConfig = useCallback(
    (config: AutoModConfig) => {
      setAutoModConfig(config);
      appendLog('SYSTEM', 'automod', 'AutoMod config updated');
    },
    [appendLog],
  );

  // Music Player progression timer
  useEffect(() => {
    if (musicState.playbackState !== 'PLAYING' || !musicState.currentTrack) {
      return;
    }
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
        return {
          playbackState: 'PLAYING',
          currentTrack: first,
          progressSeconds: 0,
          queue: rest,
        };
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
    setMusicState((prev) => ({
      ...prev,
      playbackState: 'STOPPED',
      progressSeconds: 0,
    }));
    appendLog('INFO', 'music', 'Playback stopped');
  }, [appendLog]);

  const musicSkip = useCallback(() => {
    setMusicState((prev) => {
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
        currentTrack: null,
        progressSeconds: 0,
        queue: [],
      };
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
          return {
            playbackState: 'PLAYING',
            currentTrack: newTrack,
            progressSeconds: 0,
            queue: prev.queue,
          };
        }
        return {
          ...prev,
          queue: [...prev.queue, newTrack],
        };
      });

      appendLog('INFO', 'music', `Track added to queue "${newTrack.title}" by ${newTrack.artist}`);
    },
    [appendLog],
  );

  // Orion Assistant chat
  const addChatMessage = useCallback((message: ChatMessage) => {
    setMessages((prev) => [...prev, message]);
  }, []);

  const botStats: BotStats = {
    totalServers: botStatus.serverCount,
    totalUsers: botStatus.memberCount,
    activeCommands: commands.length,
    uptimeFormatted: botStatus.uptimeFormatted,
  };

  return {
    botStatus,
    commands,
    autoModConfig,
    musicState,
    logs,
    isConsoleConnected,
    autoScroll,
    messages,
    botStats,
    activityData: DEFAULT_ACTIVITY_DATA,
    deployBot,
    toggleBotOnline,
    saveCommand,
    deleteCommand,
    saveCommandsToCloud,
    updateAutoModConfig,
    deployAutoModConfig,
    appendLog,
    clearLogs,
    toggleConsoleConnection,
    toggleAutoScroll,
    musicPlay,
    musicPause,
    musicStop,
    musicSkip,
    musicAddTrack,
    addChatMessage,
  };
}
