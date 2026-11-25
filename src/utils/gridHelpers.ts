import type { AppRoute } from '../types/grid';

const DISCORD_TOKEN_REGEX = /^[A-Za-z0-9_-]{24,}\.[A-Za-z0-9_-]{4,9}\.[A-Za-z0-9_-]{25,}$/;

export function isTokenFormatValid(token: string): boolean {
  return DISCORD_TOKEN_REGEX.test(token.trim());
}

export function normalizeDiscordUsername(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  return trimmed.startsWith('@') ? trimmed : `@${trimmed}`;
}

export function isDiscordAccountValid(username: string): boolean {
  const cleaned = username.trim().replace(/^@+/, '');
  return cleaned.length >= 2 && !/\s/.test(cleaned);
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const DISCORD_ID_REGEX = /^\d{17,20}$/;

export function isDiscordContactValid(contact: string): boolean {
  const cleaned = contact.trim();
  return EMAIL_REGEX.test(cleaned) || DISCORD_ID_REGEX.test(cleaned);
}

export function isOfficialDiscordEntryAllowed(params: {
  username: string;
  contact: string;
  verifiedUsername?: string;
  officialVerified: boolean;
}): boolean {
  if (!params.officialVerified) return false;
  if (!isDiscordAccountValid(params.username)) return false;
  if (!isDiscordContactValid(params.contact)) return false;
  const typed = params.username.trim().replace(/^@+/, '').toLowerCase();
  const verified = (params.verifiedUsername || '').trim().replace(/^@+/, '').toLowerCase();
  return Boolean(verified && typed === verified);
}

export function resolveChannelRoute(channelId: string): AppRoute {
  switch (channelId) {
    case 'orion-assistant':
    case 'chat-ai':
      return 'doubt_assistant';
    case 'stats-dashboard':
      return 'stats_dashboard';
    case 'music-player':
    case 'audio-notes':
      return 'music_player';
    case 'settings':
      return 'settings';
    case 'auto-mod':
    case 'auto-ban':
      return 'auto_mod';
    case 'token-connect':
      return 'bot_creation';
    case 'grid-origin':
      return 'grid_origin_loading';
    case 'devtools':
    case 'scripts':
      return 'command_builder';
    case 'notes-hub':
      return 'doubt_assistant';
    default:
      return 'tool_library';
  }
}
