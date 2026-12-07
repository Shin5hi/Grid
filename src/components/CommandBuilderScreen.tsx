import { useState } from 'react';
import { Check, Cloud, Layers, Pencil, Plus, Trash2, X, Zap } from 'lucide-react';
import type { BotCommand, Language, ResponseType } from '../types/grid';
import {
  COMMAND_TEMPLATES,
  templateToBotCommand,
  type CommandTemplate,
} from '../utils/gridHelpers';

interface CommandBuilderScreenProps {
  lang: Language;
  commands: BotCommand[];
  onSaveCommand: (command: BotCommand, originalName?: string) => void;
  onDeleteCommand: (command: BotCommand) => void;
  onSaveToCloud: (commands: BotCommand[]) => void;
}

const RESPONSE_TYPES: {
  id: ResponseType;
  label: string;
  accent: string;
  hint: string;
}[] = [
  {
    id: 'TEXT',
    label: 'Text',
    accent: '#00E5FF',
    hint: "Type the bot's text reply…",
  },
  {
    id: 'EMBED',
    label: 'Embed',
    accent: '#BB86FC',
    hint: 'Enter embed JSON or description…',
  },
  {
    id: 'RANDOM_MEME',
    label: 'Random Meme',
    accent: '#FFD600',
    hint: 'Enter subreddit name (e.g. memes)…',
  },
];

export function CommandBuilderScreen({
  commands,
  onSaveCommand,
  onDeleteCommand,
  onSaveToCloud,
}: CommandBuilderScreenProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCommand, setEditingCommand] = useState<BotCommand | null>(null);
  const [commandName, setCommandName] = useState('');
  const [selectedType, setSelectedType] = useState<ResponseType>('TEXT');
  const [responseContent, setResponseContent] = useState('');
  const [nameError, setNameError] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncedMessage, setSyncedMessage] = useState(false);

  const openAdd = () => {
    setEditingCommand(null);
    setCommandName('');
    setSelectedType('TEXT');
    setResponseContent('');
    setNameError(null);
    setDialogOpen(true);
  };

  const openEdit = (cmd: BotCommand) => {
    setEditingCommand(cmd);
    setCommandName(cmd.name);
    setSelectedType(cmd.responseType);
    setResponseContent(cmd.responseContent);
    setNameError(null);
    setDialogOpen(true);
  };

  const handleUseTemplate = (tpl: CommandTemplate) => {
    const existing = commands.find((c) => c.name === tpl.name) ?? null;
    setEditingCommand(existing);
    setCommandName(tpl.name);
    setSelectedType(tpl.responseType);
    setResponseContent(tpl.responseContent);
    setNameError(null);
    setDialogOpen(true);
  };

  const handleQuickAddTemplate = (tpl: CommandTemplate) => {
    const existing = commands.find((c) => c.name === tpl.name);
    onSaveCommand(templateToBotCommand(tpl), existing?.name);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = commandName.trim().toLowerCase();
    if (!trimmed) {
      setNameError('Command name cannot be empty');
      return;
    }
    if (trimmed.includes(' ')) {
      setNameError('No spaces allowed in command name');
      return;
    }
    if (!/^[a-z0-9_-]+$/.test(trimmed)) {
      setNameError('Only lowercase letters, numbers, _ and -');
      return;
    }
    if (!editingCommand && commands.some((c) => c.name === trimmed)) {
      setNameError(`Command '/${trimmed}' already exists`);
      return;
    }
    if (!responseContent.trim()) return;

    onSaveCommand(
      {
        name: trimmed,
        responseType: selectedType,
        responseContent: responseContent.trim(),
      },
      editingCommand?.name,
    );
    setDialogOpen(false);
  };

  const handleCloudSync = () => {
    if (commands.length === 0 || isSyncing) return;
    setIsSyncing(true);
    setSyncedMessage(false);
    window.setTimeout(() => {
      onSaveToCloud(commands);
      setIsSyncing(false);
      setSyncedMessage(true);
      window.setTimeout(() => setSyncedMessage(false), 2500);
    }, 450);
  };

  return (
    <div className="px-4 sm:px-6 py-6 space-y-5 font-mono">
      {/* Header */}
      <div className="rounded-2xl bg-[#1E2024] border border-[#2E3136] p-5">
        <h1 className="text-lg font-bold tracking-wider text-[#5865F2]">COMMAND BUILDER</h1>
        <p className="mt-1 text-xs text-[#B5BAC1]">
          Create and manage custom bot commands visually.
        </p>
      </div>

      {/* Stats Bar */}
      <div className="rounded-xl border border-[#2E3136] bg-[#1E2024] px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-[#B5BAC1]">
          <Zap className="w-4 h-4 text-[#00E5FF]" />
          <span>REGISTERED COMMANDS</span>
        </div>
        <span className="text-lg font-bold text-[#00E5FF] tabular-nums">{commands.length}</span>
      </div>

      {/* Command Templates */}
      <section className="space-y-2.5" aria-label="Command Templates">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[11px] font-bold tracking-wider text-[#B5BAC1]">
            <Layers className="w-3.5 h-3.5 text-[#BB86FC]" />
            <span>COMMAND TEMPLATES</span>
          </div>
          <span className="text-[11px] text-[#80848E]">Pre-built structures</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {COMMAND_TEMPLATES.map((tpl) => {
            const exists = commands.some((c) => c.name === tpl.name);
            const typeMeta =
              RESPONSE_TYPES.find((t) => t.id === tpl.responseType) ?? RESPONSE_TYPES[0];
            return (
              <div
                key={tpl.id}
                className="rounded-xl border border-[#2E3136] bg-[#1E2024] p-3.5 flex flex-col justify-between gap-3 hover:border-[#5865F2]/60 transition-colors"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-white">/{tpl.name}</span>
                    <span
                      className="text-[10px] font-bold px-2 py-0.5 rounded border"
                      style={{
                        color: typeMeta.accent,
                        borderColor: `${typeMeta.accent}4D`,
                        backgroundColor: `${typeMeta.accent}1A`,
                      }}
                    >
                      {typeMeta.label}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#80848E]">{tpl.category}</div>
                  <p className="text-xs text-[#B5BAC1] leading-snug">{tpl.description}</p>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleUseTemplate(tpl)}
                    className="flex-1 h-8 rounded-lg border border-[#5865F2]/50 bg-[#5865F2]/15 hover:bg-[#5865F2]/25 text-[11px] font-bold text-[#A5B4FC] transition-colors"
                  >
                    {exists ? 'Customize' : 'Use Template'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickAddTemplate(tpl)}
                    aria-label={`Quick add /${tpl.name} template`}
                    className={`h-8 px-2.5 rounded-lg border text-[11px] font-bold flex items-center gap-1 transition-colors ${
                      exists
                        ? 'border-[#57F287]/40 bg-[#57F287]/10 text-[#57F287]'
                        : 'border-[#2E3136] bg-[#121316] hover:border-[#57F287]/50 text-[#B5BAC1] hover:text-[#57F287]'
                    }`}
                  >
                    {exists ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                    <span>{exists ? 'Added' : 'Add'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Command List */}
      <section className="space-y-2">
        <div className="text-[11px] font-bold tracking-wider text-[#B5BAC1]">COMMANDS</div>

        {commands.length === 0 ? (
          <div className="rounded-xl border border-[#2E3136] bg-[#1E2024] py-12 text-center space-y-1.5">
            <div className="text-sm font-medium text-[#80848E]">No commands yet</div>
            <div className="text-xs text-[#80848E]/70">
              Select a template above or click '+ Add Command' below to create one
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-[#2E3136] bg-[#1E2024] divide-y divide-[#2E3136]">
            {commands.map((cmd) => {
              const typeMeta =
                RESPONSE_TYPES.find((t) => t.id === cmd.responseType) ?? RESPONSE_TYPES[0];
              return (
                <div
                  key={cmd.name}
                  className="px-4 py-3.5 flex items-center gap-3 hover:bg-[#25282E]/50 transition-colors"
                >
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center font-bold text-lg border shrink-0"
                    style={{
                      color: typeMeta.accent,
                      backgroundColor: `${typeMeta.accent}1F`,
                      borderColor: `${typeMeta.accent}4D`,
                    }}
                  >
                    /
                  </div>
                  <button
                    type="button"
                    onClick={() => openEdit(cmd)}
                    className="flex-1 min-w-0 text-left"
                  >
                    <div className="text-sm font-bold text-white truncate">/{cmd.name}</div>
                    <div className="mt-0.5 flex items-center gap-2 text-[11px]">
                      <span className="font-bold" style={{ color: typeMeta.accent }}>
                        {typeMeta.label}
                      </span>
                      <span className="text-[#80848E] truncate">· {cmd.responseContent}</span>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(cmd)}
                    aria-label={`Edit /${cmd.name}`}
                    className="w-8 h-8 rounded-lg bg-[#00E5FF]/10 text-[#00E5FF] flex items-center justify-center hover:bg-[#00E5FF]/20 transition-colors"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteCommand(cmd)}
                    aria-label={`Delete /${cmd.name}`}
                    className="w-8 h-8 rounded-lg bg-[#ED4245]/10 text-[#ED4245] flex items-center justify-center hover:bg-[#ED4245]/20 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Add + Save to Cloud */}
      <div className="space-y-3">
        <button
          type="button"
          onClick={openAdd}
          className="w-full h-12 rounded-xl bg-[#5865F2]/15 border border-[#5865F2]/40 text-[#5865F2] hover:bg-[#5865F2]/25 font-bold text-xs tracking-wider uppercase flex items-center justify-center gap-2 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add Command</span>
        </button>

        <button
          type="button"
          disabled={commands.length === 0 || isSyncing}
          onClick={handleCloudSync}
          className="w-full h-14 rounded-xl border-2 border-[#57F287]/60 bg-gradient-to-r from-[#57F287]/12 to-[#00E5FF]/12 text-[#57F287] disabled:opacity-35 disabled:cursor-not-allowed font-bold text-sm tracking-widest uppercase flex items-center justify-center gap-2 transition-colors"
        >
          <Cloud className="w-4 h-4" />
          <span>
            {isSyncing ? 'Syncing to cloud…' : syncedMessage ? 'Saved to Cloud' : 'Save to Cloud'}
          </span>
        </button>
      </div>

      {/* Add/Edit Modal */}
      {dialogOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => setDialogOpen(false)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-[#2E3136] bg-[#1E2024] p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold tracking-wider text-[#5865F2] uppercase">
                {editingCommand ? 'Edit Command' : 'New Command'}
              </h2>
              <button
                type="button"
                onClick={() => setDialogOpen(false)}
                aria-label="Close command dialog"
                className="text-[#B5BAC1] hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label
                htmlFor="command-name-input"
                className="block text-[10px] font-bold tracking-wider text-[#B5BAC1] uppercase"
              >
                COMMAND NAME
              </label>
              <div
                className={`mt-1.5 flex items-center h-11 rounded-lg border bg-[#121316] px-3 ${
                  nameError ? 'border-[#ED4245]' : 'border-[#2E3136]'
                }`}
              >
                <span className="text-[#5865F2] font-bold mr-1">/</span>
                <input
                  id="command-name-input"
                  type="text"
                  disabled={Boolean(editingCommand)}
                  value={commandName}
                  onChange={(e) => {
                    setCommandName(e.target.value.toLowerCase().slice(0, 32));
                    setNameError(null);
                  }}
                  placeholder="ping, kick, poll"
                  className="flex-1 bg-transparent text-sm text-white placeholder-[#80848E] disabled:text-[#80848E] focus:outline-none"
                />
              </div>
              {nameError && <p className="mt-1 text-[11px] text-[#ED4245]">{nameError}</p>}
            </div>

            <div>
              <div className="text-[10px] font-bold tracking-wider text-[#B5BAC1] uppercase mb-1.5">
                RESPONSE TYPE
              </div>
              <div className="grid grid-cols-3 gap-2">
                {RESPONSE_TYPES.map((type) => {
                  const selected = selectedType === type.id;
                  return (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => setSelectedType(type.id)}
                      className="py-2.5 px-2 rounded-lg border text-xs font-bold transition-colors"
                      style={{
                        borderColor: selected ? type.accent : '#2E3136',
                        backgroundColor: selected ? `${type.accent}1F` : 'transparent',
                        color: selected ? type.accent : '#B5BAC1',
                      }}
                    >
                      {type.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="command-response-input"
                  className="block text-[10px] font-bold tracking-wider text-[#B5BAC1] uppercase"
                >
                  RESPONSE CONTENT
                </label>
                <span className="text-[10px] text-[#80848E] tabular-nums">
                  {responseContent.length}/500
                </span>
              </div>
              <textarea
                id="command-response-input"
                rows={4}
                required
                maxLength={500}
                value={responseContent}
                onChange={(e) => setResponseContent(e.target.value.slice(0, 500))}
                placeholder={RESPONSE_TYPES.find((t) => t.id === selectedType)?.hint}
                className="mt-1.5 w-full rounded-lg border border-[#2E3136] bg-[#121316] p-3 text-sm text-white placeholder-[#80848E] focus:outline-none focus:border-[#5865F2]"
              />
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setDialogOpen(false)}
                className="px-4 py-2 rounded-lg border border-[#2E3136] text-xs font-bold text-[#B5BAC1] hover:text-white"
              >
                CANCEL
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#57F287]/20 text-[#57F287] border border-[#57F287]/40 text-xs font-bold hover:bg-[#57F287]/30"
              >
                {editingCommand ? 'UPDATE' : 'SAVE'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
