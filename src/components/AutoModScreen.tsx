import { useState } from 'react';
import { Brain, Link2, Shield } from 'lucide-react';
import type { AutoModConfig, Language, ToxicityAction } from '../types/grid';

interface AutoModScreenProps {
  lang: Language;
  config: AutoModConfig;
  onConfigChanged: (config: AutoModConfig) => void;
  onDeployConfig: (config: AutoModConfig) => void;
}

const TOXICITY_ACTIONS: { id: ToxicityAction; label: string }[] = [
  { id: 'WARN', label: 'Warn' },
  { id: 'DELETE', label: 'Delete' },
  { id: 'MUTE', label: 'Mute' },
  { id: 'BAN', label: 'Ban' },
];

export function AutoModScreen({
  lang,
  config,
  onConfigChanged,
  onDeployConfig,
}: AutoModScreenProps) {
  const [savedBanner, setSavedBanner] = useState(false);

  const update = (patch: Partial<AutoModConfig>) => {
    onConfigChanged({ ...config, ...patch });
  };

  const handleDeploy = () => {
    onDeployConfig(config);
    setSavedBanner(true);
    window.setTimeout(() => setSavedBanner(false), 2500);
  };

  return (
    <div className="px-4 sm:px-6 py-6 space-y-4">
      {/* Header */}
      <div className="rounded-2xl bg-[#14151B] border border-[#26282F] p-5">
        <h1 className="text-lg font-bold tracking-wider text-[#22C55E]">AUTOMOD</h1>
        <p className="mt-1 text-xs text-[#9CA3AF]">
          {lang === 'es'
            ? 'Configura reglas de moderación inteligente para tu servidor.'
            : 'Configure AI-powered moderation rules for your server.'}
        </p>
      </div>

      {/* 1. AI Toxicity Filter */}
      <ModCard
        title={lang === 'es' ? 'Filtro de toxicidad IA' : 'AI Toxicity Filter'}
        subtitle="Powered by Google Gemini"
        icon={<Brain className="w-5 h-5 text-[#7C5CFF]" />}
        accentColor="#7C5CFF"
        enabled={config.toxicityFilterEnabled}
        onToggle={(val) => update({ toxicityFilterEnabled: val })}
      >
        <div className="pt-4 space-y-4 border-t border-[#26282F] mt-4">
          <LabeledSlider
            label={lang === 'es' ? 'SENSIBILIDAD' : 'SENSITIVITY'}
            value={config.toxicitySensitivity}
            min={0}
            max={1}
            step={0.05}
            valueLabel={`${Math.round(config.toxicitySensitivity * 100)}%`}
            accentColor="#7C5CFF"
            onChange={(val) => update({ toxicitySensitivity: val })}
          />
          <div>
            <div className="text-[10px] font-bold tracking-wider text-[#9CA3AF] uppercase mb-2">
              {lang === 'es' ? 'ACCIÓN ANTE INFRACCIÓN' : 'ACTION ON VIOLATION'}
            </div>
            <div className="grid grid-cols-4 gap-2">
              {TOXICITY_ACTIONS.map((action) => {
                const selected = config.toxicityAction === action.id;
                return (
                  <button
                    key={action.id}
                    type="button"
                    onClick={() => update({ toxicityAction: action.id })}
                    className={`py-2 px-2 rounded-lg border text-xs font-semibold transition-colors ${
                      selected
                        ? 'border-[#7C5CFF] bg-[#7C5CFF]/15 text-[#A78BFA]'
                        : 'border-[#26282F] text-[#9CA3AF] hover:text-white'
                    }`}
                  >
                    {action.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </ModCard>

      {/* 2. Link Blocking */}
      <ModCard
        title={lang === 'es' ? 'Bloqueo de enlaces' : 'Link Blocking'}
        subtitle={
          lang === 'es'
            ? 'Bloquea URLs no autorizadas en mensajes'
            : 'Block unauthorized URLs in messages'
        }
        icon={<Link2 className="w-5 h-5 text-[#F59E0B]" />}
        accentColor="#F59E0B"
        enabled={config.linkBlockingEnabled}
        onToggle={(val) => update({ linkBlockingEnabled: val })}
      >
        <div className="pt-4 space-y-2 border-t border-[#26282F] mt-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-white">
              {lang === 'es' ? 'Permitir dominios en lista blanca' : 'Allow whitelisted domains'}
            </span>
            <ToggleSwitch
              checked={config.allowWhitelistedLinks}
              accentColor="#F59E0B"
              onChange={(val) => update({ allowWhitelistedLinks: val })}
            />
          </div>
          <p className="text-xs text-[#6B7280]">
            Whitelisted: discord.com, youtube.com, github.com
          </p>
        </div>
      </ModCard>

      {/* 3. Spam Protection */}
      <ModCard
        title={lang === 'es' ? 'Protección anti-spam' : 'Spam Protection'}
        subtitle={
          lang === 'es'
            ? 'Control de frecuencia y silencio automático'
            : 'Rate limiting & auto-mute for spam'
        }
        icon={<Shield className="w-5 h-5 text-[#5B8DEF]" />}
        accentColor="#5B8DEF"
        enabled={config.spamProtectionEnabled}
        onToggle={(val) => update({ spamProtectionEnabled: val })}
      >
        <div className="pt-4 space-y-4 border-t border-[#26282F] mt-4">
          <LabeledSlider
            label={lang === 'es' ? 'UMBRAL DE MENSAJES' : 'MESSAGE THRESHOLD'}
            value={config.spamMessageThreshold}
            min={2}
            max={20}
            step={1}
            valueLabel={`${config.spamMessageThreshold} msgs`}
            accentColor="#5B8DEF"
            onChange={(val) => update({ spamMessageThreshold: Math.round(val) })}
          />
          <LabeledSlider
            label={lang === 'es' ? 'VENTANA DE TIEMPO' : 'TIME WINDOW'}
            value={config.spamWindowSeconds}
            min={5}
            max={60}
            step={1}
            valueLabel={`${config.spamWindowSeconds}s`}
            accentColor="#5B8DEF"
            onChange={(val) => update({ spamWindowSeconds: Math.round(val) })}
          />
          <LabeledSlider
            label={lang === 'es' ? 'DURACIÓN DE SILENCIO' : 'MUTE DURATION'}
            value={config.spamMuteDurationMinutes}
            min={1}
            max={60}
            step={1}
            valueLabel={`${config.spamMuteDurationMinutes} min`}
            accentColor="#5B8DEF"
            onChange={(val) => update({ spamMuteDurationMinutes: Math.round(val) })}
          />
        </div>
      </ModCard>

      {/* Deploy Button */}
      <button
        type="button"
        onClick={handleDeploy}
        className="w-full h-13 rounded-xl bg-[#22C55E]/15 border border-[#22C55E]/40 text-[#22C55E] hover:bg-[#22C55E]/25 font-bold text-xs tracking-wider uppercase transition-colors"
      >
        {savedBanner
          ? lang === 'es'
            ? 'Configuración AutoMod desplegada'
            : 'AutoMod Config Deployed'
          : lang === 'es'
            ? 'Desplegar configuración AutoMod'
            : 'Deploy AutoMod Config'}
      </button>
    </div>
  );
}

function ModCard({
  title,
  subtitle,
  icon,
  accentColor,
  enabled,
  onToggle,
  children,
}: {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  accentColor: string;
  enabled: boolean;
  onToggle: (val: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <div
      className="rounded-2xl border bg-[#14151B] p-4 transition-colors"
      style={{
        borderColor: enabled ? `${accentColor}66` : '#26282F',
      }}
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#1C1E26] flex items-center justify-center shrink-0">
            {icon}
          </div>
          <div>
            <div
              className="text-sm font-bold"
              style={{ color: enabled ? accentColor : '#FFFFFF' }}
            >
              {title}
            </div>
            <div className="text-xs text-[#6B7280]">{subtitle}</div>
          </div>
        </div>
        <ToggleSwitch checked={enabled} accentColor={accentColor} onChange={onToggle} />
      </div>
      {enabled && children}
    </div>
  );
}

function ToggleSwitch({
  checked,
  accentColor,
  onChange,
}: {
  checked: boolean;
  accentColor: string;
  onChange: (val: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="w-11 h-6 rounded-full p-0.5 transition-colors shrink-0"
      style={{
        backgroundColor: checked ? `${accentColor}4D` : '#2A2D36',
      }}
    >
      <span
        className={`block w-5 h-5 rounded-full transition-transform ${
          checked ? 'translate-x-5' : 'translate-x-0'
        }`}
        style={{ backgroundColor: checked ? accentColor : '#9CA3AF' }}
      />
    </button>
  );
}

function LabeledSlider({
  label,
  value,
  min,
  max,
  step,
  valueLabel,
  accentColor,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  valueLabel: string;
  accentColor: string;
  onChange: (val: number) => void;
}) {
  return (
    <div>
      <div className="flex items-center justify-between text-xs mb-1.5">
        <span className="text-[10px] font-bold tracking-wider text-[#9CA3AF]">{label}</span>
        <span className="font-bold tabular-nums" style={{ color: accentColor }}>
          {valueLabel}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full cursor-pointer"
        style={{ accentColor }}
      />
    </div>
  );
}
