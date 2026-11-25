export type AppRoute =
  | 'splash'
  | 'grid_origin_loading'
  | 'dashboard'
  | 'tool_library'
  | 'settings'
  | 'live_console'
  | 'auto_mod'
  | 'command_builder'
  | 'bot_creation'
  | 'doubt_assistant'
  | 'stats_dashboard'
  | 'music_player';

export type Language = 'es' | 'en';

export type BotSpecialization =
  | 'moderation'
  | 'music'
  | 'community'
  | 'all_in_one';

export interface BotProfile {
  id: string;
  botName: string;
  applicationId: string;
  specialization: BotSpecialization;
  messageContentIntent: boolean;
  isOnline: boolean;
  serverCount: number;
  memberCount: number;
  uptimeFormatted: string;
  ping: number;
  createdAt: number;
}

export interface DiscordAccount {
  username: string;
  contact: string;
  verified?: boolean;
  discordId?: string;
}

export interface BotStatus {
  isOnline: boolean;
  botName: string;
  serverCount: number;
  memberCount: number;
  uptimeFormatted: string;
  ping: number;
  isLoggedIn: boolean;
  avatarUrl: string;
  username: string;
  discordUsername?: string;
  discordContact?: string;
  discordVerified?: boolean;
  specialization?: BotSpecialization;
  applicationId?: string;
  messageContentIntent?: boolean;
}

export type DeployStep = 'CONNECT' | 'CONFIG' | 'DEPLOY';

export type ResponseType = 'TEXT' | 'EMBED' | 'RANDOM_MEME';

export interface BotCommand {
  name: string;
  responseType: ResponseType;
  responseContent: string;
}

export type ToxicityAction = 'WARN' | 'DELETE' | 'MUTE' | 'BAN';

export interface AutoModConfig {
  toxicityFilterEnabled: boolean;
  toxicitySensitivity: number; // 0.0 - 1.0
  toxicityAction: ToxicityAction;
  linkBlockingEnabled: boolean;
  allowWhitelistedLinks: boolean;
  spamProtectionEnabled: boolean;
  spamMessageThreshold: number; // 2 - 20
  spamWindowSeconds: number; // 5 - 60
  spamMuteDurationMinutes: number; // 1 - 60
}

export type LogLevel = 'INFO' | 'WARN' | 'ERROR' | 'DEBUG' | 'SYSTEM';

export interface LogEntry {
  id: number;
  timestamp: string;
  level: LogLevel;
  source: string;
  message: string;
}

export type ChannelType = 'TEXT' | 'VOICE' | 'ANNOUNCEMENT' | 'STAGE';
export type ChannelPermission = 'public' | 'members' | 'mods' | 'admin';

export interface TreeChannel {
  id: string;
  name: string;
  type: ChannelType;
  isPro?: boolean;
  label: string;
  count?: number;
  icon: string;
  permission?: ChannelPermission;
  isCustom?: boolean;
}

export interface TreeCategory {
  id: string;
  name: string;
  accentColor: string;
  channels: TreeChannel[];
  initiallyExpanded?: boolean;
  count: number;
}

export interface BotStats {
  totalServers: number;
  totalUsers: number;
  activeCommands: number;
  uptimeFormatted: string;
}

export interface ActivityDataPoint {
  label: string;
  value: number;
}

export type PlaybackState = 'PLAYING' | 'PAUSED' | 'STOPPED';

export interface Track {
  id: string;
  title: string;
  artist: string;
  durationSeconds: number;
  url?: string;
  thumbnailEmoji: string;
}

export interface MusicPlayerState {
  playbackState: PlaybackState;
  currentTrack: Track | null;
  progressSeconds: number;
  queue: Track[];
}

export type MessageRole = 'USER' | 'ASSISTANT';

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: number;
}

export interface NoteItem {
  id: string;
  title: string;
  content: string;
  updatedAt: number;
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  timestamp: string;
  read: boolean;
}
