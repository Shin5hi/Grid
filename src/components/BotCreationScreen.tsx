import { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Layers,
  Music,
  Rocket,
  Settings,
  Shield,
  Trash2,
  Users,
} from 'lucide-react';
import type { BotProfile, BotSpecialization, DeployStep, Language } from '../types/grid';
import { isTokenFormatValid } from '../utils/gridHelpers';

interface BotCreationScreenProps {
  lang: Language;
  bots: BotProfile[];
  activeBotId: string | null;
  onDeploy: (payload: {
    token: string;
    botName: string;
    applicationId: string;
    specialization: BotSpecialization;
    messageContentIntent: boolean;
  }) => void;
  onSelectBot: (id: string) => void;
  onDeleteBot: (id: string) => void;
  onOpenDashboard: () => void;
}

const SPECIALIZATIONS: {
  id: BotSpecialization;
  labelEs: string;
  labelEn: string;
  descEs: string;
  descEn: string;
  icon: typeof Shield;
}[] = [
  {
    id: 'moderation',
    labelEs: 'Moderación',
    labelEn: 'Moderation',
    descEs: 'AutoMod, filtros de enlaces y logs',
    descEn: 'AutoMod, link filters, and logs',
    icon: Shield,
  },
  {
    id: 'music',
    labelEs: 'Música y Voz',
    labelEn: 'Music & Voice',
    descEs: 'Cola de reproducción y canales de voz',
    descEn: 'Queue playback and voice channels',
    icon: Music,
  },
  {
    id: 'community',
    labelEs: 'Comunidad',
    labelEn: 'Community',
    descEs: 'Comandos personalizados y bienvenida',
    descEn: 'Custom commands and welcome tools',
    icon: Users,
  },
  {
    id: 'all_in_one',
    labelEs: 'Todo en uno',
    labelEn: 'All-in-One',
    descEs: 'Todas las capacidades activas en The Tree',
    descEn: 'Full suite enabled across The Tree',
    icon: Layers,
  },
];

export function BotCreationScreen({
  lang,
  bots,
  activeBotId,
  onDeploy,
  onSelectBot,
  onDeleteBot,
  onOpenDashboard,
}: BotCreationScreenProps) {
  const [step, setStep] = useState<DeployStep>('CONNECT');
  const [botName, setBotName] = useState('');
  const [applicationId, setApplicationId] = useState('');
  const [token, setToken] = useState('');
  const [showToken, setShowToken] = useState(false);
  const [specialization, setSpecialization] = useState<BotSpecialization>('moderation');
  const [messageContentIntent, setMessageContentIntent] = useState(false);
  const [isDeploying, setIsDeploying] = useState(false);
  const [deployComplete, setDeployComplete] = useState(false);
  const [copiedInvite, setCopiedInvite] = useState(false);

  const isTokenValid = useMemo(() => isTokenFormatValid(token), [token]);
  const isAppIdValid = useMemo(() => /^\d{17,20}$/.test(applicationId.trim()), [applicationId]);
  const oauthInviteUrl = useMemo(() => {
    if (!isAppIdValid) return '';
    const permInt =
      specialization === 'moderation'
        ? 8
        : specialization === 'music'
          ? 36700160
          : 274877975552;
    return `https://discord.com/oauth2/authorize?client_id=${applicationId.trim()}&scope=bot%20applications.commands&permissions=${permInt}`;
  }, [applicationId, isAppIdValid, specialization]);

  const handleDeploy = () => {
    if (!botName.trim() || !isTokenValid || isDeploying) return;
    setIsDeploying(true);
    window.setTimeout(() => {
      onDeploy({
        token,
        botName: botName.trim(),
        applicationId: applicationId.trim(),
        specialization,
        messageContentIntent,
      });
      setIsDeploying(false);
      setDeployComplete(true);
    }, 600);
  };

  const resetWizard = () => {
    setStep('CONNECT');
    setBotName('');
    setApplicationId('');
    setToken('');
    setShowToken(false);
    setSpecialization('moderation');
    setMessageContentIntent(false);
    setIsDeploying(false);
    setDeployComplete(false);
  };

  return (
    <div className="px-4 sm:px-6 py-6 space-y-6">
      {/* Header */}
      <div className="rounded-2xl bg-[#1E2024] border border-[#2E3136] p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-lg font-bold tracking-wider text-[#00E5FF]">
            {lang === 'es' ? 'NUEVO BOT · LANZAMIENTO' : 'BOT LAUNCH'}
          </h1>
          <p className="mt-1 text-xs text-[#B5BAC1]">
            {lang === 'es'
              ? 'Conecta tu token de Discord, configura su especialización y despliega.'
              : 'Connect your Discord token, configure specialization, and deploy.'}
          </p>
        </div>
        <a
          href="https://discord.com/developers/applications"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#2E3136] bg-[#121316] text-xs font-medium text-[#00E5FF] hover:border-[#00E5FF]/60 transition-colors whitespace-nowrap shrink-0"
        >
          <span>{lang === 'es' ? 'Abrir Developer Portal' : 'Open Developer Portal'}</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Step Progress Indicator */}
      <div className="flex items-center justify-between gap-2 px-2">
        {(
          [
            { id: 'CONNECT', label: lang === 'es' ? 'Conectar' : 'Connect', icon: KeyRound },
            { id: 'CONFIG', label: lang === 'es' ? 'Configurar' : 'Config', icon: Settings },
            { id: 'DEPLOY', label: lang === 'es' ? 'Desplegar' : 'Deploy', icon: Rocket },
          ] as const
        ).map((item, idx) => {
          const stepsOrder: DeployStep[] = ['CONNECT', 'CONFIG', 'DEPLOY'];
          const currentIdx = stepsOrder.indexOf(step);
          const itemIdx = stepsOrder.indexOf(item.id);
          const isCompleted = itemIdx < currentIdx || (item.id === 'DEPLOY' && deployComplete);
          const isActive = item.id === step && !deployComplete;
          const Icon = item.icon;

          return (
            <div key={item.id} className="flex items-center flex-1 last:flex-none">
              <div className="flex flex-col items-center gap-1.5">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center border transition-colors ${
                    isCompleted
                      ? 'border-[#57F287] bg-[#57F287]/20 text-[#57F287]'
                      : isActive
                        ? 'border-[#00E5FF] bg-[#00E5FF]/10 text-[#00E5FF]'
                        : 'border-[#2E3136] text-[#80848E]'
                  }`}
                >
                  {isCompleted ? <Check className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                </div>
                <span
                  className={`text-[10px] font-bold tracking-wider uppercase ${
                    isCompleted
                      ? 'text-[#57F287]'
                      : isActive
                        ? 'text-[#00E5FF]'
                        : 'text-[#80848E]'
                  }`}
                >
                  {item.label}
                </span>
              </div>
              {idx < 2 && (
                <div
                  className={`flex-1 h-0.5 mx-3 mb-5 ${
                    itemIdx < currentIdx ? 'bg-[#57F287]/50' : 'bg-[#2E3136]'
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Step 1: Connect */}
      {step === 'CONNECT' && (
        <div className="rounded-2xl bg-[#1E2024] border border-[#2E3136] p-5 space-y-4">
          <div>
            <label className="block text-[11px] font-bold tracking-wider text-[#B5BAC1] uppercase">
              {lang === 'es' ? 'TOKEN DE DISCORD' : 'DISCORD BOT TOKEN'}
            </label>
            <div
              className={`mt-2 flex items-center h-12 rounded-xl border bg-[#121316] px-3.5 transition-colors ${
                !token
                  ? 'border-[#00E5FF]/40'
                  : isTokenValid
                    ? 'border-[#57F287]'
                    : 'border-[#EB459E]'
              }`}
            >
              <KeyRound className="w-4 h-4 text-[#80848E] shrink-0" />
              <input
                type={showToken ? 'text' : 'password'}
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="NzM4NTk3…"
                className="flex-1 bg-transparent px-3 text-sm font-mono text-white placeholder-[#80848E] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowToken((prev) => !prev)}
                aria-label={showToken ? 'Hide token' : 'Show token'}
                className="p-1.5 rounded-lg text-[#B5BAC1] hover:text-white"
              >
                {showToken ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="mt-2 text-xs text-[#80848E]">
              {lang === 'es'
                ? 'Portal → Bot → Restablecer token (solo se muestra una vez). Grid no lo guarda.'
                : 'Portal → Bot → Reset Token (shown once). Grid does not store your token.'}
            </p>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <span
                className={`text-xs ${
                  !token
                    ? 'text-[#80848E]'
                    : isTokenValid
                      ? 'text-[#57F287]'
                      : 'text-[#ED4245]'
                }`}
              >
                {!token
                  ? lang === 'es'
                    ? 'Pega tu token del Discord Developer Portal'
                    : 'Paste your bot token from the Discord Developer Portal'
                  : isTokenValid
                    ? lang === 'es'
                      ? 'Formato de token válido'
                      : 'Token format looks valid'
                    : lang === 'es'
                      ? 'Formato inválido — esperado: Base64.Timestamp.HMAC'
                      : 'Invalid token format — expected: Base64.Timestamp.HMAC'}
              </span>
              <button
                type="button"
                onClick={() =>
                  setToken('MTIzNDU2Nzg5MDEyMzQ1Njc4OTA1Ng.G1a2B3.abcdefghijklmnopqrstuvwxyz0123456')
                }
                className="text-xs font-medium text-[#00E5FF] hover:underline"
              >
                {lang === 'es' ? 'Usar token de demo' : 'Fill demo token'}
              </button>
            </div>
          </div>

          <button
            type="button"
            disabled={!isTokenValid}
            onClick={() => setStep('CONFIG')}
            className="w-full h-12 rounded-xl font-bold text-xs tracking-wider uppercase transition-colors disabled:opacity-40 disabled:cursor-not-allowed bg-[#57F287]/15 text-[#57F287] border border-[#57F287]/40 hover:bg-[#57F287]/25"
          >
            {isTokenValid
              ? lang === 'es'
                ? 'Validar y continuar'
                : 'Validate & Continue'
              : lang === 'es'
                ? 'Validar token'
                : 'Validate'}
          </button>
        </div>
      )}

      {/* Step 2: Config */}
      {step === 'CONFIG' && (
        <div className="rounded-2xl bg-[#1E2024] border border-[#2E3136] p-5 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold tracking-wider text-[#B5BAC1] uppercase">
                {lang === 'es' ? 'NOMBRE DEL BOT' : 'BOT NAME'}
              </label>
              <input
                type="text"
                value={botName}
                onChange={(e) => setBotName(e.target.value)}
                placeholder={lang === 'es' ? 'Mi Bot de Discord' : 'My Awesome Bot'}
                className="mt-2 w-full h-12 rounded-xl border border-[#2E3136] bg-[#121316] px-3.5 text-sm text-white placeholder-[#80848E] focus:outline-none focus:border-[#00E5FF]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold tracking-wider text-[#B5BAC1] uppercase">
                {lang === 'es' ? 'ID DE LA APLICACIÓN' : 'APPLICATION ID'}
              </label>
              <input
                type="text"
                value={applicationId}
                onChange={(e) => setApplicationId(e.target.value)}
                placeholder="1234567890123456789"
                className="mt-2 w-full h-12 rounded-xl border border-[#2E3136] bg-[#121316] px-3.5 text-sm font-mono text-white placeholder-[#80848E] focus:outline-none focus:border-[#00E5FF]"
              />
              <p className="mt-1.5 text-[11px] text-[#80848E]">
                {lang === 'es'
                  ? 'Portal → Información general → Identificador de la aplicación.'
                  : 'Portal → General Information → Application ID.'}
              </p>
            </div>
          </div>

          <div>
            <div className="text-[11px] font-bold tracking-wider text-[#B5BAC1] uppercase mb-2">
              {lang === 'es' ? 'ESPECIALIZACIÓN' : 'SPECIALIZATION'}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SPECIALIZATIONS.map((spec) => {
                const Icon = spec.icon;
                const selected = specialization === spec.id;
                return (
                  <button
                    key={spec.id}
                    type="button"
                    onClick={() => setSpecialization(spec.id)}
                    className={`text-left rounded-xl p-3.5 border transition-colors flex items-start gap-3 ${
                      selected
                        ? 'border-[#00E5FF] bg-[#00E5FF]/10'
                        : 'border-[#2E3136] bg-[#121316] hover:border-[#3E4249]'
                    }`}
                  >
                    <Icon
                      className={`w-5 h-5 mt-0.5 shrink-0 ${
                        selected ? 'text-[#00E5FF]' : 'text-[#80848E]'
                      }`}
                    />
                    <div>
                      <div className="text-sm font-semibold text-white">
                        {lang === 'es' ? spec.labelEs : spec.labelEn}
                      </div>
                      <div className="text-xs text-[#9CA3AF]">
                        {lang === 'es' ? spec.descEs : spec.descEn}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <label className="flex items-start gap-3 cursor-pointer select-none rounded-xl border border-[#2E3136] bg-[#121316] p-3.5">
            <input
              type="checkbox"
              checked={messageContentIntent}
              onChange={(e) => setMessageContentIntent(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-[#7C5CFF]"
            />
            <span className="text-xs text-[#B5BAC1] leading-relaxed">
              {lang === 'es'
                ? 'Activé el Message Content Intent en Bot (solo si usas AutoMod o comandos con prefijo)'
                : 'I enabled Message Content Intent under Bot (only needed for AutoMod or prefix commands)'}
            </span>
          </label>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setStep('CONNECT')}
              className="px-5 h-11 rounded-xl border border-[#2E3136] text-xs font-bold text-[#B5BAC1] hover:text-white transition-colors"
            >
              {lang === 'es' ? 'Atrás' : 'Back'}
            </button>
            <button
              type="button"
              disabled={!botName.trim()}
              onClick={() => setStep('DEPLOY')}
              className="flex-1 h-11 rounded-xl bg-[#00E5FF]/15 border border-[#00E5FF]/40 text-xs font-bold text-[#00E5FF] hover:bg-[#00E5FF]/25 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              {lang === 'es' ? 'Continuar' : 'Continue'}
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Deploy */}
      {step === 'DEPLOY' && (
        <div className="rounded-2xl bg-[#1E2024] border border-[#2E3136] p-5 space-y-5">
          <div>
            <div className="text-[11px] font-bold tracking-wider text-[#00E5FF] uppercase">
              {lang === 'es' ? 'RESUMEN DE DESPLIEGUE' : 'DEPLOYMENT SUMMARY'}
            </div>
            <div className="mt-3 space-y-2.5 text-xs">
              <SummaryRow label={lang === 'es' ? 'Nombre del bot' : 'Bot Name'} value={botName} />
              <SummaryRow
                label={lang === 'es' ? 'ID de aplicación' : 'Application ID'}
                value={applicationId || 'Auto'}
              />
              <SummaryRow
                label={lang === 'es' ? 'Especialización' : 'Specialization'}
                value={specialization.replace('_', ' ')}
              />
              <SummaryRow
                label="Message Content Intent"
                value={messageContentIntent ? (lang === 'es' ? 'Activo' : 'Enabled') : 'Off'}
              />
              <SummaryRow label="Token" value="••••••••••••••••••••" />
              <SummaryRow label={lang === 'es' ? 'Región' : 'Region'} value="US-East (auto)" />
            </div>
          </div>

          {/* Ready-to-deploy live checklist */}
          <div className="rounded-xl border border-[#2E3136] bg-[#121316] p-4 space-y-3">
            <div className="text-[11px] font-bold tracking-wider text-[#B5BAC1] uppercase">
              {lang === 'es' ? 'LISTO PARA DESPLEGAR' : 'READY TO DEPLOY'}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <ChecklistItem
                ok={isTokenValid}
                label={lang === 'es' ? 'Token con formato correcto' : 'Token format valid'}
              />
              <ChecklistItem
                ok={isAppIdValid}
                label={
                  lang === 'es'
                    ? 'ID de aplicación válido (17–20 dígitos)'
                    : 'Valid Application ID (17–20 digits)'
                }
              />
              <ChecklistItem
                ok={Boolean(oauthInviteUrl)}
                label={
                  lang === 'es' ? 'Enlace OAuth2 generado' : 'OAuth2 install link generated'
                }
              />
              <ChecklistItem
                ok={messageContentIntent}
                label={
                  lang === 'es'
                    ? 'Message Content Intent confirmado'
                    : 'Message Content Intent confirmed'
                }
              />
            </div>

            {oauthInviteUrl && (
              <div className="pt-2 border-t border-[#2E3136] flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={oauthInviteUrl}
                  aria-label="Discord OAuth2 Invite URL"
                  className="flex-1 min-w-[200px] h-9 rounded-lg border border-[#2E3136] bg-[#0F1015] px-2.5 text-[11px] font-mono text-[#00E5FF] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    void navigator.clipboard?.writeText(oauthInviteUrl);
                    setCopiedInvite(true);
                    window.setTimeout(() => setCopiedInvite(false), 1800);
                  }}
                  className="h-9 px-3 rounded-lg border border-[#2E3136] bg-[#1E2024] hover:border-[#00E5FF]/50 text-xs font-medium text-white flex items-center gap-1.5"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copiedInvite ? (lang === 'es' ? 'Copiado' : 'Copied') : lang === 'es' ? 'Copiar' : 'Copy'}</span>
                </button>
                <a
                  href={oauthInviteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-9 px-3 rounded-lg bg-[#5865F2] hover:bg-[#4752C4] text-xs font-semibold text-white inline-flex items-center gap-1.5"
                >
                  <span>{lang === 'es' ? 'Instalar' : 'Install'}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}
          </div>

          {isDeploying && (
            <div className="py-4 text-center text-sm font-medium text-[#57F287]">
              {lang === 'es' ? 'Desplegando en la nube…' : 'Deploying…'}
            </div>
          )}

          {deployComplete ? (
            <div className="space-y-3 text-center">
              <div className="text-sm font-bold text-[#57F287]">
                ✓ {lang === 'es' ? 'DESPLEGADO CORRECTAMENTE' : 'DEPLOYED SUCCESSFULLY'}
              </div>
              <div className="flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={onOpenDashboard}
                  className="px-5 py-2.5 rounded-xl bg-[#7C5CFF] hover:bg-[#6A48F5] text-xs font-semibold text-white transition-colors"
                >
                  {lang === 'es' ? 'Ver en Dashboard' : 'View on Dashboard'}
                </button>
                <button
                  type="button"
                  onClick={resetWizard}
                  className="px-5 py-2.5 rounded-xl border border-[#2E3136] text-xs font-semibold text-[#B5BAC1] hover:text-white transition-colors"
                >
                  {lang === 'es' ? 'Crear otro bot' : 'Create Another Bot'}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <button
                type="button"
                disabled={isDeploying}
                onClick={handleDeploy}
                className="w-full h-14 rounded-xl border-2 border-[#57F287]/70 bg-gradient-to-r from-[#57F287]/15 to-[#00E5FF]/15 text-[#57F287] font-bold text-sm tracking-widest uppercase hover:from-[#57F287]/25 hover:to-[#00E5FF]/25 transition-colors animate-glow-pulse"
              >
                {lang === 'es' ? 'Desplegar en la nube' : 'Deploy to Cloud'}
              </button>
              <button
                type="button"
                onClick={() => setStep('CONFIG')}
                className="w-full h-11 rounded-xl border border-[#2E3136] text-xs font-bold text-[#B5BAC1] hover:text-white transition-colors"
              >
                {lang === 'es' ? 'Volver a configuración' : 'Back to Config'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Managed Bots List */}
      <section className="space-y-3">
        <div className="text-[11px] font-bold tracking-wider text-[#6B7280] uppercase">
          {lang === 'es' ? 'BOTS GESTIONADOS' : 'MANAGED BOTS'} ({bots.length})
        </div>
        {bots.length === 0 ? (
          <div className="rounded-2xl border border-[#26282F] bg-[#14151B] p-6 text-center text-xs text-[#6B7280]">
            {lang === 'es'
              ? 'Aún no has creado ningún bot. Completa los pasos superiores para activar contadores y The Tree.'
              : 'No bots created yet. Complete the launch wizard above to populate metrics and The Tree.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {bots.map((b) => {
              const isSelected = b.id === activeBotId;
              return (
                <div
                  key={b.id}
                  className={`rounded-2xl border p-4 flex items-center justify-between gap-3 bg-[#14151B] ${
                    isSelected ? 'border-[#7C5CFF]' : 'border-[#26282F]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectBot(b.id)}
                    className="flex-1 text-left min-w-0"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-white truncate">{b.botName}</span>
                      <span
                        className={`text-[11px] font-medium ${
                          b.isOnline ? 'text-[#22C55E]' : 'text-[#6B7280]'
                        }`}
                      >
                        {b.isOnline ? 'Online' : 'Offline'}
                      </span>
                    </div>
                    <div className="mt-1 text-xs text-[#9CA3AF] tabular-nums">
                      {b.specialization} · {b.serverCount} servers · {b.memberCount} members
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteBot(b.id)}
                    aria-label={`Delete ${b.botName}`}
                    className="p-2 rounded-lg text-[#6B7280] hover:text-[#EF4444] hover:bg-[#EF4444]/10 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 py-1 border-b border-[#2E3136]/60 last:border-b-0">
      <span className="text-[#80848E] uppercase">{label}</span>
      <span className="text-white font-semibold truncate">{value}</span>
    </div>
  );
}

function ChecklistItem({ ok, label }: { ok: boolean; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <span
        className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${
          ok ? 'bg-[#57F287]/20 text-[#57F287]' : 'bg-[#2E3136] text-[#80848E]'
        }`}
      >
        {ok ? '✓' : '·'}
      </span>
      <span className={ok ? 'text-[#E5E7EB]' : 'text-[#80848E]'}>{label}</span>
    </div>
  );
}
