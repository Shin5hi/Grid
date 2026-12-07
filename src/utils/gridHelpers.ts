import type { AppRoute, BotCommand, ResponseType } from '../types/grid';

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

export interface CommandTemplate {
  id: string;
  name: string;
  category: string;
  description: string;
  responseType: ResponseType;
  responseContent: string;
}

export const COMMAND_TEMPLATES: CommandTemplate[] = [
  {
    id: 'tpl-kick',
    name: 'kick',
    category: 'Moderation',
    description: 'Remove a member from the server with a reason.',
    responseType: 'EMBED',
    responseContent:
      '{"title":"Member Kicked","description":"Removed {user} from the server. Reason: {reason}","color":"#F59E0B"}',
  },
  {
    id: 'tpl-ban',
    name: 'ban',
    category: 'Moderation',
    description: 'Permanently ban a member and log the moderation action.',
    responseType: 'EMBED',
    responseContent:
      '{"title":"Member Banned","description":"Banned {user} from the server. Reason: {reason}","color":"#ED4245"}',
  },
  {
    id: 'tpl-poll',
    name: 'poll',
    category: 'Community',
    description: 'Launch a yes/no community poll embed with reactions.',
    responseType: 'EMBED',
    responseContent:
      '{"title":"Community Poll","description":"Question: {question}\\nVote with ✅ or ❌ below.","color":"#5865F2"}',
  },
  {
    id: 'tpl-warn',
    name: 'warn',
    category: 'Moderation',
    description: 'Issue an official moderation warning to a user.',
    responseType: 'TEXT',
    responseContent: '⚠️ {user}, you have received an official warning. Reason: {reason}',
  },
  {
    id: 'tpl-welcome',
    name: 'welcome',
    category: 'Community',
    description: 'Greet newly joined server members automatically.',
    responseType: 'TEXT',
    responseContent: 'Welcome {user} to {server}! Read #rules to get started.',
  },
];

export function templateToBotCommand(template: CommandTemplate): BotCommand {
  return {
    name: template.name,
    responseType: template.responseType,
    responseContent: template.responseContent,
  };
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
