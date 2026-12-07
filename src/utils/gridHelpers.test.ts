import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COMMAND_TEMPLATES,
  isDiscordAccountValid,
  isDiscordContactValid,
  isOfficialDiscordEntryAllowed,
  isTokenFormatValid,
  normalizeDiscordUsername,
  resolveChannelRoute,
  templateToBotCommand,
} from './gridHelpers';

test('normalizeDiscordUsername trims whitespace and ensures leading @', () => {
  assert.equal(normalizeDiscordUsername('  shin_dev '), '@shin_dev');
  assert.equal(normalizeDiscordUsername('@shin_dev'), '@shin_dev');
  assert.equal(normalizeDiscordUsername('   '), '');
});

test('isDiscordAccountValid requires at least 2 non-whitespace handle chars', () => {
  assert.equal(isDiscordAccountValid(''), false);
  assert.equal(isDiscordAccountValid('@'), false);
  assert.equal(isDiscordAccountValid('a'), false);
  assert.equal(isDiscordAccountValid('@a'), false);
  assert.equal(isDiscordAccountValid('ab'), true);
  assert.equal(isDiscordAccountValid('@shin_dev'), true);
  assert.equal(isDiscordAccountValid('bad user'), false);
});

test('isDiscordContactValid accepts valid email or 17-20 digit Discord ID', () => {
  assert.equal(isDiscordContactValid(''), false);
  assert.equal(isDiscordContactValid('not-an-email'), false);
  assert.equal(isDiscordContactValid('12345'), false);
  assert.equal(isDiscordContactValid('shin@discord.gg'), true);
  assert.equal(isDiscordContactValid('123456789012345678'), true);
});

test('isOfficialDiscordEntryAllowed blocks missing contact, unverified, or mismatched Discord accounts', () => {
  assert.equal(
    isOfficialDiscordEntryAllowed({
      username: '@shin_dev',
      contact: '',
      verifiedUsername: '@shin_dev',
      officialVerified: true,
    }),
    false,
  );
  assert.equal(
    isOfficialDiscordEntryAllowed({
      username: '@shin_dev',
      contact: 'shin@discord.gg',
      verifiedUsername: '@shin_dev',
      officialVerified: false,
    }),
    false,
  );
  assert.equal(
    isOfficialDiscordEntryAllowed({
      username: '@other_user',
      contact: 'shin@discord.gg',
      verifiedUsername: '@shin_dev',
      officialVerified: true,
    }),
    false,
  );
  assert.equal(
    isOfficialDiscordEntryAllowed({
      username: 'shin_dev',
      contact: 'shin@discord.gg',
      verifiedUsername: '@shin_dev',
      officialVerified: true,
    }),
    true,
  );
});

test('COMMAND_TEMPLATES includes kick, ban, and poll and converts cleanly to BotCommand', () => {
  const names = COMMAND_TEMPLATES.map((t) => t.name);
  assert.equal(names.includes('kick'), true);
  assert.equal(names.includes('ban'), true);
  assert.equal(names.includes('poll'), true);
  const poll = COMMAND_TEMPLATES.find((t) => t.name === 'poll');
  assert.ok(poll);
  const cmd = templateToBotCommand(poll);
  assert.equal(cmd.name, 'poll');
  assert.equal(cmd.responseType, 'EMBED');
  assert.ok(cmd.responseContent.length > 0);
});

test('isTokenFormatValid validates Discord bot token structure', () => {
  assert.equal(isTokenFormatValid('invalid-token'), false);
  assert.equal(
    isTokenFormatValid('MTIzNDU2Nzg5MDEyMzQ1Njc4OTAxMjM0.AbCdEf.abcdefghijklmnopqrstuvwxyz12345'),
    true,
  );
});

test('resolveChannelRoute maps known channel IDs to app routes', () => {
  assert.equal(resolveChannelRoute('auto-mod'), 'auto_mod');
  assert.equal(resolveChannelRoute('token-connect'), 'bot_creation');
  assert.equal(resolveChannelRoute('unknown-id'), 'tool_library');
});
