import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Minus, Plus, Power, Send, X } from 'lucide-react';
import type { AppRoute, BotProfile, Language } from '../types/grid';
import { generateOrionResponse } from '../state/useGridStore';

interface OrionBubbleProps {
  lang: Language;
  currentRoute: AppRoute;
  bots: BotProfile[];
  onOpenFullAssistant: () => void;
}

interface PopMessage {
  role: 'o' | 'u';
  text: string;
}

const QUICK_CHIPS_ES = [
  '¿Cómo creo mi primer bot?',
  '¿Qué hace AutoMod?',
  '¿Dónde saco el token?',
  '/pantalla',
];

const QUICK_CHIPS_EN = [
  'How do I create a bot?',
  'What does AutoMod do?',
  'Where is the Discord token?',
  '/pantalla',
];

export function OrionBubble({
  lang,
  currentRoute,
  bots,
  onOpenFullAssistant,
}: OrionBubbleProps) {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isOpen, setIsOpen] = useState(false);
  const [isPoweredOff, setIsPoweredOff] = useState(false);
  const [panelScale, setPanelScale] = useState(1);
  const [showFaq, setShowFaq] = useState(true);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<PopMessage[]>([
    {
      role: 'o',
      text: '¡Hola! Soy Orión. Pregúntame cualquier duda: sobre tu bot, sobre Grid o escribe /comandos.',
    },
  ]);

  const listRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    moved: boolean;
  } | null>(null);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages.length, busy, isOpen]);

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: offset.x,
      origY: offset.y,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      dragRef.current.moved = true;
    }
    setOffset({
      x: dragRef.current.origX + dx,
      y: dragRef.current.origY + dy,
    });
  };

  const handlePointerUp = () => {
    const wasMoved = dragRef.current?.moved ?? false;
    dragRef.current = null;
    if (!wasMoved) {
      if (isPoweredOff) {
        setIsPoweredOff(false);
        setMessages((prev) => [
          ...prev,
          { role: 'o', text: '¡Estoy de vuelta! ¿En qué te ayudo? 💡' },
        ]);
        setIsOpen(true);
      } else {
        setIsOpen((prev) => !prev);
      }
    }
  };

  const sendMessage = (raw: string) => {
    const text = raw.trim();
    if (!text || busy) return;
    const lower = text.toLowerCase();

    setMessages((prev) => [...prev, { role: 'u', text }]);
    setInput('');
    setShowFaq(false);

    if (lower === '/comandos') {
      setMessages((prev) => [
        ...prev,
        {
          role: 'o',
          text: 'Comandos disponibles:\n/o · Llamar a Orión\n/off · Apagar burbuja\n/on · Encender burbuja\n/pantalla · Analizar pantalla actual\n/comandos · Ver esta lista',
        },
      ]);
      return;
    }

    if (lower === '/off' || /ap[aá]gate|desc[oó]nect/.test(lower)) {
      setMessages((prev) => [
        ...prev,
        { role: 'o', text: 'Vale, me desconecto y apago mi luz. Tócame cuando me necesites. 💤' },
      ]);
      window.setTimeout(() => {
        setIsOpen(false);
        setIsPoweredOff(true);
      }, 900);
      return;
    }

    if (lower === '/on' || lower === '/o') {
      setIsPoweredOff(false);
      setMessages((prev) => [...prev, { role: 'o', text: '¡Presente! Ya estoy aquí. 💡' }]);
      return;
    }

    if (lower === '/pantalla') {
      const botList =
        bots.length > 0 ? bots.map((b) => b.botName).join(', ') : 'ninguno todavía';
      setMessages((prev) => [
        ...prev,
        {
          role: 'o',
          text: `Estás en "${currentRoute}". Bots activos: ${botList}. Usa la barra superior para buscar o revisar notificaciones, o crea un bot desde Proyectos.`,
        },
      ]);
      return;
    }

    setBusy(true);
    window.setTimeout(() => {
      setBusy(false);
      setMessages((prev) => [...prev, { role: 'o', text: generateOrionResponse(text, lang) }]);
    }, 450);
  };

  const panelW = Math.round(310 * panelScale);
  const panelH = Math.round(380 * panelScale);
  const chips = lang === 'es' ? QUICK_CHIPS_ES : QUICK_CHIPS_EN;

  return (
    <div
      className="fixed bottom-20 right-5 md:bottom-6 md:right-6 z-40 select-none"
      style={{ transform: `translate(${offset.x}px, ${offset.y}px)` }}
    >
      {/* Floating Popover Chat */}
      {isOpen && (
        <section
          aria-label="Chat con Orión"
          style={{ width: `${Math.min(panelW, 380)}px`, height: `${Math.min(panelH, 480)}px` }}
          className="absolute bottom-16 right-0 rounded-2xl bg-[#101117] border-2 border-[#5865F2] shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="px-3.5 py-2.5 border-b border-[#26282F] flex items-center gap-2.5 shrink-0">
            <OrionRobotSvg size={30} />
            <div className="flex-1 min-w-0">
              <div className="text-sm font-bold text-white leading-tight">Orión</div>
              <div className="text-[11px] text-[#9CA3AF] truncate">
                {lang === 'es' ? 'Tu asistente · modo básico' : 'Assistant · basic mode'}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setPanelScale((s) => Math.max(0.85, Number((s - 0.1).toFixed(2))))}
              aria-label="Hacer más pequeño"
              className="p-1 text-[#9CA3AF] hover:text-white"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setPanelScale((s) => Math.min(1.2, Number((s + 0.1).toFixed(2))))}
              aria-label="Hacer más grande"
              className="p-1 text-[#9CA3AF] hover:text-white"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                setIsPoweredOff(true);
              }}
              title="Desconectar a Orión"
              aria-label="Desconectar a Orión"
              className="p-1 text-[#9CA3AF] hover:text-[#EF4444]"
            >
              <Power className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Cerrar"
              className="p-1 text-[#9CA3AF] hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div ref={listRef} className="flex-1 overflow-y-auto p-3 space-y-2.5 text-xs">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`max-w-[88%] px-3 py-2 rounded-xl whitespace-pre-wrap leading-relaxed ${
                  m.role === 'u'
                    ? 'ml-auto bg-[#5865F2] text-white rounded-br-sm'
                    : 'mr-auto bg-white/5 border border-white/10 text-[#EAF1FF] rounded-bl-sm'
                }`}
              >
                {m.text}
              </div>
            ))}
            {busy && (
              <div className="mr-auto px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-[#9CA3AF]">
                Orión está escribiendo…
              </div>
            )}
          </div>

          {/* Offline Notice */}
          <div className="px-3 pb-1 text-[11px] text-[#FBBF24] flex items-center justify-between">
            <span>
              {lang === 'es'
                ? 'Sin conexión con la IA: respondo en modo básico.'
                : 'Offline: basic mode active.'}
            </span>
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                onOpenFullAssistant();
              }}
              className="text-[#8EA1FF] hover:underline ml-2 shrink-0"
            >
              {lang === 'es' ? 'Abrir vista' : 'Full view'}
            </button>
          </div>

          {/* FAQ chips */}
          <div className="border-t border-[#26282F]">
            <button
              type="button"
              onClick={() => setShowFaq((prev) => !prev)}
              className="w-full py-1 flex items-center justify-center text-[#9CA3AF] hover:text-white"
              aria-label="Preguntas frecuentes"
            >
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${showFaq ? 'rotate-180' : ''}`}
              />
            </button>
            {showFaq && (
              <div className="px-3 pb-2 flex flex-wrap gap-1.5">
                {chips.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => sendMessage(c)}
                    className="px-2.5 py-1 rounded-full border border-[#3CE1FF]/60 text-[#3CE1FF] text-[11px] hover:bg-[#3CE1FF] hover:text-[#080F24] transition-colors"
                  >
                    {c}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="p-2.5 border-t border-[#26282F] flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                lang === 'es' ? 'Escribe o usa /comandos…' : 'Type or use /comandos…'
              }
              className="flex-1 h-9 rounded-full bg-white/5 border border-white/10 px-3 text-xs text-white placeholder-[#9CA3AF] focus:outline-none focus:border-[#5865F2]"
            />
            <button
              type="submit"
              disabled={!input.trim() || busy}
              aria-label="Enviar"
              className="w-9 h-9 rounded-full bg-[#5865F2] disabled:opacity-40 text-white flex items-center justify-center shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </section>
      )}

      {/* Draggable Floating Bubble */}
      {!isPoweredOff && (
        <span
          aria-hidden="true"
          className="absolute inset-[-4px] rounded-full bg-[#5470f2]/25 animate-orion-pulse pointer-events-none"
        />
      )}
      <button
        type="button"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        aria-label="Asistente Orión"
        title={isPoweredOff ? 'Orión desconectado (toca para encender)' : 'Orión'}
        className={`relative w-14 h-14 rounded-full bg-[#14151B] border border-white/20 shadow-lg shadow-black/50 flex items-center justify-center cursor-grab active:cursor-grabbing transition-all ${
          isPoweredOff ? 'grayscale brightness-50' : 'hover:border-[#3CE1FF]/70'
        }`}
      >
        <OrionRobotSvg size={38} />
      </button>
    </div>
  );
}

function OrionRobotSvg({ size = 38 }: { size?: number }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
      <circle cx="14" cy="7" r="3.2" fill="#5470f2" />
      <circle cx="34" cy="7" r="3.2" fill="#5470f2" />
      <path
        d="M15 10l2 6M33 10l-2 6"
        stroke="#5470f2"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <rect x="3" y="22" width="7" height="12" rx="3.5" fill="#5470f2" />
      <rect x="38" y="22" width="7" height="12" rx="3.5" fill="#5470f2" />
      <rect x="7" y="14" width="34" height="29" rx="13" fill="#5470f2" />
      <rect x="12" y="19" width="24" height="19" rx="9" fill="#14151b" />
      <path
        d="M18 25l5 3-5 3"
        stroke="#2fd4ec"
        strokeWidth="2.4"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M26 32h6" stroke="#2fd4ec" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}
