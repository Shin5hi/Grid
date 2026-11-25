import { useState } from 'react';
import { ListMusic, Music, Pause, Play, Plus, Search, SkipForward, Square } from 'lucide-react';
import type { Language, MusicPlayerState } from '../types/grid';

interface MusicPlayerScreenProps {
  lang: Language;
  state: MusicPlayerState;
  onPlay: () => void;
  onPause: () => void;
  onSkip: () => void;
  onStop: () => void;
  onAddTrack: (query: string) => void;
}

function fmtTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function MusicPlayerScreen({
  lang,
  state,
  onPlay,
  onPause,
  onSkip,
  onStop,
  onAddTrack,
}: MusicPlayerScreenProps) {
  const [query, setQuery] = useState('');
  const ct = state.currentTrack;
  const isPlaying = state.playbackState === 'PLAYING';
  const progressPct =
    ct && ct.durationSeconds > 0
      ? Math.min(100, Math.max(0, (state.progressSeconds / ct.durationSeconds) * 100))
      : 0;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    onAddTrack(query);
    setQuery('');
  };

  return (
    <div className="px-4 sm:px-6 py-6 space-y-5">
      {/* Header */}
      <div className="rounded-2xl bg-[#14151B] border border-[#26282F] p-5">
        <h1 className="text-xl font-semibold text-white">
          {lang === 'es' ? 'Reproductor de música' : 'Music Player'}
        </h1>
        <p className="mt-1 text-xs text-[#9CA3AF]">
          {lang === 'es'
            ? 'Transmite música a tu canal de voz en Discord.'
            : 'Stream music to your Discord voice channel.'}
        </p>
      </div>

      {/* Now Playing Card */}
      <div className="rounded-2xl bg-[#14151B] border border-[#26282F] p-5 space-y-4">
        <div
          className={`text-xs font-medium ${
            ct && state.playbackState !== 'STOPPED' ? 'text-[#7C5CFF]' : 'text-[#6B7280]'
          }`}
        >
          {lang === 'es' ? 'Reproduciendo ahora' : 'Now Playing'}
        </div>

        {ct ? (
          <>
            <div className="flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-xl bg-[#7C5CFF]/15 flex items-center justify-center text-2xl shrink-0">
                {ct.thumbnailEmoji}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-base font-semibold text-white truncate">{ct.title}</div>
                <div className="text-xs text-[#9CA3AF] truncate">{ct.artist}</div>
              </div>
              <span
                className="text-xs font-medium shrink-0"
                style={{
                  color:
                    state.playbackState === 'PLAYING'
                      ? '#22C55E'
                      : state.playbackState === 'PAUSED'
                        ? '#F59E0B'
                        : '#EF4444',
                }}
              >
                {state.playbackState === 'PLAYING'
                  ? lang === 'es'
                    ? '▶ Reproduciendo'
                    : '▶ Playing'
                  : state.playbackState === 'PAUSED'
                    ? lang === 'es'
                      ? '❚❚ Pausado'
                      : '❚❚ Paused'
                    : lang === 'es'
                      ? '■ Detenido'
                      : '■ Stopped'}
              </span>
            </div>

            <div>
              <div className="w-full h-1.5 rounded-full bg-[#2A2D36] overflow-hidden">
                <div
                  className="h-full bg-[#7C5CFF] rounded-full transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <div className="mt-1.5 flex items-center justify-between text-[11px] font-mono tabular-nums">
                <span className="text-[#7C5CFF]">{fmtTime(state.progressSeconds)}</span>
                <span className="text-[#6B7280]">{fmtTime(ct.durationSeconds)}</span>
              </div>
            </div>
          </>
        ) : (
          <div className="py-8 flex flex-col items-center justify-center text-center">
            <Music className="w-8 h-8 text-[#6B7280] mb-2" />
            <span className="text-xs text-[#6B7280]">
              {lang === 'es' ? 'Ninguna pista cargada' : 'No track loaded'}
            </span>
          </div>
        )}
      </div>

      {/* Playback Controls */}
      <div className="flex items-center justify-center gap-8">
        <button
          type="button"
          disabled={!ct || state.playbackState === 'STOPPED'}
          onClick={onStop}
          className="flex flex-col items-center gap-1.5 disabled:opacity-35"
        >
          <span className="w-11 h-11 rounded-full border border-[#EF4444]/40 bg-[#EF4444]/10 text-[#EF4444] flex items-center justify-center">
            <Square className="w-4 h-4" />
          </span>
          <span className="text-[11px] text-[#EF4444] font-medium">Stop</span>
        </button>

        <button
          type="button"
          disabled={!ct && state.queue.length === 0}
          onClick={isPlaying ? onPause : onPlay}
          className="flex flex-col items-center gap-1.5 disabled:opacity-35"
        >
          <span className="w-16 h-16 rounded-full border-2 border-[#7C5CFF]/50 bg-[#7C5CFF]/15 text-[#7C5CFF] flex items-center justify-center">
            {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
          </span>
          <span className="text-xs text-[#7C5CFF] font-semibold">
            {isPlaying ? (lang === 'es' ? 'Pausa' : 'Pause') : 'Play'}
          </span>
        </button>

        <button
          type="button"
          disabled={!ct}
          onClick={onSkip}
          className="flex flex-col items-center gap-1.5 disabled:opacity-35"
        >
          <span className="w-11 h-11 rounded-full border border-[#7C5CFF]/40 bg-[#7C5CFF]/10 text-[#7C5CFF] flex items-center justify-center">
            <SkipForward className="w-4 h-4" />
          </span>
          <span className="text-[11px] text-[#7C5CFF] font-medium">Skip</span>
        </button>
      </div>

      {/* Add Track */}
      <form onSubmit={handleAdd} className="space-y-2">
        <label className="block text-xs font-medium text-[#9CA3AF]">
          {lang === 'es' ? 'Añadir pista' : 'Add Track'}
        </label>
        <div className="flex items-center gap-2 rounded-xl border border-[#26282F] bg-[#0F1015] px-3 h-12">
          <Search className="w-4 h-4 text-[#6B7280] shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={lang === 'es' ? 'URL o nombre de la canción…' : 'URL or name…'}
            className="flex-1 bg-transparent text-sm text-white placeholder-[#6B7280] focus:outline-none"
          />
          <button
            type="submit"
            disabled={!query.trim()}
            className="px-3.5 py-1.5 rounded-lg bg-[#7C5CFF] hover:bg-[#6A48F5] disabled:opacity-40 text-xs font-semibold text-white flex items-center gap-1 transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{lang === 'es' ? 'Añadir' : 'Add'}</span>
          </button>
        </div>
      </form>

      {/* Queue */}
      <section className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-[#9CA3AF]">
            {lang === 'es' ? 'Cola' : 'Queue'}
          </span>
          <span className="text-[#7C5CFF] tabular-nums">
            {state.queue.length}{' '}
            {lang === 'es'
              ? state.queue.length === 1
                ? 'pista'
                : 'pistas'
              : state.queue.length === 1
                ? 'track'
                : 'tracks'}
          </span>
        </div>

        <div className="rounded-2xl bg-[#14151B] border border-[#26282F] divide-y divide-[#26282F]">
          {state.queue.length === 0 ? (
            <div className="py-10 flex flex-col items-center justify-center text-center">
              <ListMusic className="w-6 h-6 text-[#6B7280] mb-2" />
              <span className="text-xs text-[#6B7280]">
                {lang === 'es' ? 'La cola está vacía' : 'Queue is empty'}
              </span>
            </div>
          ) : (
            state.queue.map((track, idx) => (
              <div key={track.id} className="px-4 py-3 flex items-center gap-3">
                <span
                  className={`w-7 text-xs font-semibold tabular-nums ${
                    idx === 0 ? 'text-[#7C5CFF]' : 'text-[#9CA3AF]'
                  }`}
                >
                  #{idx + 1}
                </span>
                <span className="text-lg">{track.thumbnailEmoji}</span>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-white truncate">{track.title}</div>
                  <div className="text-xs text-[#6B7280] truncate">{track.artist}</div>
                </div>
                <span className="text-xs font-mono text-[#9CA3AF] tabular-nums">
                  {fmtTime(track.durationSeconds)}
                </span>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
