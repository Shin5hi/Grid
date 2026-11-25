import { useState } from 'react';
import { ChevronRight, Plus, Radio, Search, X } from 'lucide-react';
import type { ChannelPermission, Language, TreeCategory } from '../types/grid';

interface ToolLibraryScreenProps {
  lang: Language;
  categories: TreeCategory[];
  onChannelSelected: (channelId: string) => void;
  onAddChannel: (params: {
    categoryId: string;
    name: string;
    emoji: string;
    uppercase: boolean;
    permission: ChannelPermission;
  }) => void;
}

export function ToolLibraryScreen({
  lang,
  categories,
  onChannelSelected,
  onAddChannel,
}: ToolLibraryScreenProps) {
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    categories.forEach((c) => {
      initial[c.id] = Boolean(c.initiallyExpanded);
    });
    return initial;
  });

  const [newChannelModalOpen, setNewChannelModalOpen] = useState(false);
  const [targetCategoryId, setTargetCategoryId] = useState(categories[1]?.id ?? 'organize');
  const [channelName, setChannelName] = useState('');
  const [channelEmoji, setChannelEmoji] = useState('');
  const [uppercase, setUppercase] = useState(false);
  const [permission, setPermission] = useState<ChannelPermission>('public');

  const filteredCategories = query.trim()
    ? categories
        .map((cat) => {
          const matched = cat.channels.filter(
            (ch) =>
              ch.name.toLowerCase().includes(query.toLowerCase()) ||
              ch.label.toLowerCase().includes(query.toLowerCase()),
          );
          if (cat.name.toLowerCase().includes(query.toLowerCase()) || matched.length > 0) {
            return { ...cat, channels: matched.length > 0 ? matched : cat.channels };
          }
          return null;
        })
        .filter((c): c is TreeCategory => c !== null)
    : categories;

  const handleCreateChannel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!channelName.trim()) return;
    onAddChannel({
      categoryId: targetCategoryId,
      name: channelName,
      emoji: channelEmoji,
      uppercase,
      permission,
    });
    setExpanded((prev) => ({ ...prev, [targetCategoryId]: true }));
    setChannelName('');
    setChannelEmoji('');
    setUppercase(false);
    setPermission('public');
    setNewChannelModalOpen(false);
  };

  return (
    <div className="px-4 sm:px-6 py-6 space-y-4">
      {/* Header */}
      <div className="rounded-2xl bg-[#14151B] border border-[#26282F] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#7C5CFF] flex items-center justify-center font-bold text-white">
            G
          </div>
          <div>
            <h1 className="text-base font-bold text-white leading-tight">The Tree</h1>
            <p className="text-xs text-[#6B7280]">Server Tree View</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setNewChannelModalOpen(true)}
          className="px-3.5 py-2 rounded-xl bg-[#7C5CFF] hover:bg-[#6A48F5] text-xs font-semibold text-white flex items-center gap-1.5 transition-colors whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{lang === 'es' ? 'Nuevo canal' : 'New Channel'}</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={lang === 'es' ? 'Buscar herramientas o canales' : 'Search tools'}
          className="w-full h-11 pl-10 pr-4 rounded-xl border border-[#26282F] bg-[#0F1015] text-sm text-white placeholder-[#6B7280] focus:outline-none focus:border-[#7C5CFF]"
        />
      </div>

      {/* Featured Orion Assistant Banner */}
      <button
        type="button"
        onClick={() => onChannelSelected('orion-assistant')}
        className="w-full rounded-xl bg-[#1C1E26] border border-[#26282F] hover:border-[#7C5CFF]/60 px-4 py-3 flex items-center gap-3 text-left transition-colors"
      >
        <Radio className="w-4 h-4 text-[#A78BFA] shrink-0" />
        <span className="flex-1 text-sm font-semibold text-white">Orion Assistant</span>
        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#7C5CFF] text-white">
          NEW
        </span>
        <ChevronRight className="w-4 h-4 text-[#6B7280]" />
      </button>

      {/* Collapsible Tree Categories */}
      <div className="rounded-2xl border border-[#26282F] bg-[#14151B] divide-y divide-[#26282F]">
        {filteredCategories.map((category) => {
          const isOpen = query.trim() ? true : Boolean(expanded[category.id]);
          return (
            <div key={category.id} className="py-1.5">
              <button
                type="button"
                onClick={() =>
                  setExpanded((prev) => ({ ...prev, [category.id]: !isOpen }))
                }
                className="w-full px-3.5 py-2 flex items-center gap-2.5 hover:bg-[#1C1E26]/60 transition-colors text-left"
              >
                <span
                  className="w-1.5 h-1.5 rounded-full shrink-0"
                  style={{ backgroundColor: category.accentColor }}
                />
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-[#1C1E26] text-[#9CA3AF] tabular-nums">
                  {category.count}
                </span>
                <span className="flex-1 text-xs font-semibold tracking-wide text-[#9CA3AF]">
                  {category.name}
                </span>
                <ChevronRight
                  className={`w-4 h-4 text-[#6B7280] transition-transform ${
                    isOpen ? 'rotate-90' : ''
                  }`}
                />
              </button>

              {isOpen && (
                <div className="mt-1 pb-1">
                  {category.channels.map((channel, idx) => {
                    const isLast = idx === category.channels.length - 1;
                    return (
                      <button
                        key={channel.id}
                        type="button"
                        onClick={() => onChannelSelected(channel.id)}
                        className="w-full h-9 pl-3 pr-4 flex items-center hover:bg-[#1C1E26] transition-colors text-left group"
                      >
                        {/* SVG Tree Branch Line matching Canvas */}
                        <svg
                          width="28"
                          height="36"
                          viewBox="0 0 28 36"
                          className="shrink-0"
                          aria-hidden="true"
                        >
                          <line
                            x1="10"
                            y1="0"
                            x2="10"
                            y2={isLast ? 18 : 36}
                            stroke="#26282F"
                            strokeWidth="1.5"
                          />
                          <line
                            x1="10"
                            y1="18"
                            x2="24"
                            y2="18"
                            stroke="#26282F"
                            strokeWidth="1.5"
                          />
                        </svg>

                        {typeof channel.count === 'number' && channel.count > 0 && (
                          <span className="mr-2 text-[10px] font-medium px-1.5 py-0.5 rounded bg-[#1C1E26] text-[#9CA3AF] tabular-nums">
                            {channel.count}
                          </span>
                        )}
                        <span className="mr-2 text-xs text-[#6B7280] w-4 text-center">
                          {channel.icon}
                        </span>
                        <span className="flex-1 text-sm text-[#D1D5DB] group-hover:text-white truncate">
                          {channel.label || channel.name}
                        </span>
                        {channel.permission && (
                          <span className="mr-2 text-[10px] text-[#6B7280]">
                            {channel.permission}
                          </span>
                        )}
                        {channel.isPro && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#EB459E]/15 text-[#EB459E]">
                            PRO
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Nuevo canal modal */}
      {newChannelModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          onClick={() => setNewChannelModalOpen(false)}
        >
          <form
            onSubmit={handleCreateChannel}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-[#26282F] bg-[#14151B] p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white">
                {lang === 'es' ? 'Nuevo canal' : 'New Channel'}
              </h2>
              <button
                type="button"
                onClick={() => setNewChannelModalOpen(false)}
                className="text-[#9CA3AF] hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-[11px] font-bold tracking-wider text-[#9CA3AF] uppercase">
                {lang === 'es' ? 'CATEGORÍA' : 'CATEGORY'}
              </label>
              <select
                value={targetCategoryId}
                onChange={(e) => setTargetCategoryId(e.target.value)}
                className="mt-1.5 w-full h-10 rounded-xl border border-[#26282F] bg-[#0F1015] px-3 text-sm text-white focus:outline-none focus:border-[#7C5CFF]"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2">
                <label className="block text-[11px] font-bold tracking-wider text-[#9CA3AF] uppercase">
                  {lang === 'es' ? 'NOMBRE' : 'NAME'}
                </label>
                <input
                  type="text"
                  required
                  value={channelName}
                  onChange={(e) => setChannelName(e.target.value)}
                  placeholder="general-bot"
                  className="mt-1.5 w-full h-10 rounded-xl border border-[#26282F] bg-[#0F1015] px-3 text-sm text-white placeholder-[#6B7280] focus:outline-none focus:border-[#7C5CFF]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold tracking-wider text-[#9CA3AF] uppercase">
                  {lang === 'es' ? 'EMOJI (OPCIONAL)' : 'EMOJI (OPT)'}
                </label>
                <input
                  type="text"
                  maxLength={4}
                  value={channelEmoji}
                  onChange={(e) => setChannelEmoji(e.target.value)}
                  placeholder="⚡"
                  className="mt-1.5 w-full h-10 rounded-xl border border-[#26282F] bg-[#0F1015] px-3 text-sm text-center text-white placeholder-[#6B7280] focus:outline-none focus:border-[#7C5CFF]"
                />
              </div>
            </div>

            <div>
              <div className="text-[11px] font-bold tracking-wider text-[#9CA3AF] uppercase mb-1.5">
                {lang === 'es' ? 'MAYÚSCULAS O MINÚSCULAS' : 'CASE FORMAT'}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setUppercase(false)}
                  className={`h-9 rounded-lg text-xs font-medium border transition-colors ${
                    !uppercase
                      ? 'border-[#7C5CFF] bg-[#7C5CFF]/15 text-white'
                      : 'border-[#26282F] bg-[#0F1015] text-[#9CA3AF]'
                  }`}
                >
                  {lang === 'es' ? 'minúsculas' : 'lowercase'}
                </button>
                <button
                  type="button"
                  onClick={() => setUppercase(true)}
                  className={`h-9 rounded-lg text-xs font-medium border transition-colors ${
                    uppercase
                      ? 'border-[#7C5CFF] bg-[#7C5CFF]/15 text-white'
                      : 'border-[#26282F] bg-[#0F1015] text-[#9CA3AF]'
                  }`}
                >
                  {lang === 'es' ? 'MAYÚSCULAS' : 'UPPERCASE'}
                </button>
              </div>
            </div>

            <div>
              <div className="text-[11px] font-bold tracking-wider text-[#9CA3AF] uppercase mb-1.5">
                {lang === 'es' ? 'PERMISOS' : 'PERMISSIONS'}
              </div>
              <div className="grid grid-cols-4 gap-2">
                {(['public', 'members', 'mods', 'admin'] as ChannelPermission[]).map((perm) => (
                  <button
                    key={perm}
                    type="button"
                    onClick={() => setPermission(perm)}
                    className={`h-9 rounded-lg text-xs font-medium capitalize border transition-colors ${
                      permission === perm
                        ? 'border-[#7C5CFF] bg-[#7C5CFF]/15 text-white'
                        : 'border-[#26282F] bg-[#0F1015] text-[#9CA3AF]'
                    }`}
                  >
                    {perm}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setNewChannelModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-[#26282F] text-xs font-medium text-[#9CA3AF] hover:text-white"
              >
                {lang === 'es' ? 'Cancelar' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#7C5CFF] hover:bg-[#6A48F5] text-xs font-semibold text-white"
              >
                {lang === 'es' ? 'Crear canal' : 'Create Channel'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
