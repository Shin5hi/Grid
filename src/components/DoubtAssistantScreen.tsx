import { useEffect, useRef, useState } from 'react';
import { Bot, Plus, Radio, Send, Trash2 } from 'lucide-react';
import type { ChatMessage, Language, NoteItem } from '../types/grid';
import { generateOrionResponse } from '../state/useGridStore';

interface DoubtAssistantScreenProps {
  lang: Language;
  messages: ChatMessage[];
  notes: NoteItem[];
  onAddMessage: (msg: ChatMessage) => void;
  onAddNote: (title: string, content: string) => void;
  onDeleteNote: (id: string) => void;
}

export function DoubtAssistantScreen({
  lang,
  messages,
  notes,
  onAddMessage,
  onAddNote,
  onDeleteNote,
}: DoubtAssistantScreenProps) {
  const [activeTab, setActiveTab] = useState<'orion' | 'notes'>('orion');
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, isTyping]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed || isTyping) return;

    onAddMessage({
      id: `user-${Date.now()}`,
      role: 'USER',
      content: trimmed,
      timestamp: Date.now(),
    });
    setInputText('');
    setIsTyping(true);

    const delay = 550 + Math.floor(Math.random() * 450);
    window.setTimeout(() => {
      setIsTyping(false);
      onAddMessage({
        id: `ai-${Date.now()}`,
        role: 'ASSISTANT',
        content: generateOrionResponse(trimmed, lang),
        timestamp: Date.now(),
      });
    }, delay);
  };

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteContent.trim() && !noteTitle.trim()) return;
    onAddNote(noteTitle, noteContent);
    setNoteTitle('');
    setNoteContent('');
  };

  const formatTime = (ts: number) =>
    new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="px-4 sm:px-6 py-6 space-y-4">
      {/* Header */}
      <div className="rounded-2xl bg-[#14151B] border border-[#26282F] p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#7C5CFF]/15 text-[#A78BFA] flex items-center justify-center shrink-0">
            <Radio className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-white">Orión</h1>
            <p className="text-xs text-[#9CA3AF]">
              {lang === 'es'
                ? 'Tu asistente · pregúntame lo que quieras'
                : 'Your assistant · ask anything about your bot'}
            </p>
          </div>
        </div>

        {/* Segmented toggle between Orion Chat and Notes */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0F1015] border border-[#26282F]">
          <button
            type="button"
            onClick={() => setActiveTab('orion')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              activeTab === 'orion' ? 'bg-[#7C5CFF] text-white' : 'text-[#9CA3AF] hover:text-white'
            }`}
          >
            Orión
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('notes')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors tabular-nums ${
              activeTab === 'notes' ? 'bg-[#7C5CFF] text-white' : 'text-[#9CA3AF] hover:text-white'
            }`}
          >
            {lang === 'es' ? `Notas (${notes.length})` : `Notes (${notes.length})`}
          </button>
        </div>
      </div>

      {activeTab === 'orion' ? (
        <div className="rounded-2xl border border-[#26282F] bg-[#14151B] flex flex-col h-[540px] overflow-hidden">
          <div className="px-4 py-2.5 border-b border-[#26282F] bg-[#0F1015] text-xs text-[#9CA3AF]">
            {lang === 'es'
              ? 'Sin conexión con la IA: respondo en modo básico.'
              : 'Offline mode: responding with built-in guidance.'}
          </div>

          {/* Chat messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((msg) => {
              const isUser = msg.role === 'USER';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  {isUser ? (
                    <div className="max-w-[82%] sm:max-w-md rounded-2xl rounded-br-sm bg-[#7C5CFF] px-4 py-2.5 text-sm text-white leading-relaxed">
                      {msg.content}
                    </div>
                  ) : (
                    <div className="max-w-[85%] sm:max-w-md rounded-2xl rounded-tl-sm bg-[#1C1E26] px-4 py-3 text-sm text-white">
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <Bot className="w-3.5 h-3.5 text-[#EB459E]" />
                        <span className="text-[11px] font-semibold text-[#EB459E]">Orión</span>
                      </div>
                      <p className="text-sm text-white whitespace-pre-line leading-relaxed">
                        {msg.content}
                      </p>
                    </div>
                  )}
                  <span className="mt-1 px-1 text-[10px] text-[#6B7280] tabular-nums">
                    {formatTime(msg.timestamp)}
                  </span>
                </div>
              );
            })}

            {isTyping && (
              <div className="inline-flex items-center gap-1.5 rounded-2xl rounded-tl-sm bg-[#1C1E26] px-4 py-3">
                <span className="w-2 h-2 rounded-full bg-[#6B7280] animate-typing-dot-1" />
                <span className="w-2 h-2 rounded-full bg-[#6B7280] animate-typing-dot-2" />
                <span className="w-2 h-2 rounded-full bg-[#6B7280] animate-typing-dot-3" />
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSend}
            className="p-3 border-t border-[#26282F] bg-[#14151B] flex items-center gap-2.5"
          >
            <input
              type="text"
              disabled={isTyping}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={
                isTyping
                  ? lang === 'es'
                    ? 'Esperando respuesta…'
                    : 'Waiting for response…'
                  : lang === 'es'
                    ? 'Escribe tu pregunta…'
                    : 'Type your question…'
              }
              className="flex-1 h-11 rounded-xl bg-[#0F1015] border border-[#26282F] px-3.5 text-sm text-white placeholder-[#6B7280] focus:outline-none focus:border-[#7C5CFF]"
            />
            <button
              type="submit"
              disabled={!inputText.trim() || isTyping}
              aria-label={lang === 'es' ? 'Enviar' : 'Send'}
              className="w-11 h-11 rounded-full bg-[#7C5CFF] hover:bg-[#6A48F5] disabled:opacity-40 text-white flex items-center justify-center transition-colors shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Add Note Form */}
          <form
            onSubmit={handleSaveNote}
            className="rounded-2xl border border-[#26282F] bg-[#14151B] p-4 space-y-3"
          >
            <input
              type="text"
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
              placeholder={lang === 'es' ? 'Título de la nota…' : 'Note title…'}
              className="w-full h-10 rounded-xl border border-[#26282F] bg-[#0F1015] px-3 text-sm text-white placeholder-[#6B7280] focus:outline-none focus:border-[#7C5CFF]"
            />
            <textarea
              rows={3}
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              placeholder={
                lang === 'es'
                  ? 'Anota comandos, ideas o pendientes de tu bot…'
                  : 'Write bot commands, ideas, or reminders…'
              }
              className="w-full rounded-xl border border-[#26282F] bg-[#0F1015] p-3 text-sm text-white placeholder-[#6B7280] focus:outline-none focus:border-[#7C5CFF]"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#7C5CFF] hover:bg-[#6A48F5] text-xs font-semibold text-white flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{lang === 'es' ? 'Guardar nota' : 'Save Note'}</span>
              </button>
            </div>
          </form>

          {/* Notes List */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {notes.map((note) => (
              <div
                key={note.id}
                className="rounded-2xl border border-[#26282F] bg-[#14151B] p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-white">{note.title}</h3>
                    <button
                      type="button"
                      onClick={() => onDeleteNote(note.id)}
                      aria-label={`Delete ${note.title}`}
                      className="text-[#6B7280] hover:text-[#EF4444] transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="mt-2 text-xs text-[#9CA3AF] whitespace-pre-line leading-relaxed">
                    {note.content}
                  </p>
                </div>
                <span className="text-[10px] text-[#6B7280] tabular-nums">
                  {new Date(note.updatedAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
