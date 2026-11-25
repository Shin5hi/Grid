import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, AtSign, CheckCircle2, ExternalLink, Lock, ShieldCheck, User } from 'lucide-react';
import { GridLogo } from './GridLogo';
import {
  isDiscordAccountValid,
  isDiscordContactValid,
  isOfficialDiscordEntryAllowed,
  normalizeDiscordUsername,
} from '../utils/gridHelpers';

interface VerifiedDiscordPayload {
  username: string;
  contact: string;
  verified: boolean;
  discordId?: string;
  sessionToken?: string;
}

interface OriginLoadingScreenProps {
  initialUsername?: string;
  initialContact?: string;
  initialVerified?: boolean;
  initialDiscordId?: string;
  onComplete: (payload: VerifiedDiscordPayload) => void;
}

export function OriginLoadingScreen({
  initialUsername = '',
  initialContact = '',
  initialVerified = false,
  initialDiscordId = '',
  onComplete,
}: OriginLoadingScreenProps) {
  const [coverStep, setCoverStep] = useState<1 | 2>(1);
  const [discordUsername, setDiscordUsername] = useState(initialUsername);
  const [discordContact, setDiscordContact] = useState(initialContact);
  const [verifiedUsername, setVerifiedUsername] = useState(initialVerified ? initialUsername : '');
  const [verifiedDiscordId, setVerifiedDiscordId] = useState(initialVerified ? initialDiscordId : '');
  const [sessionToken, setSessionToken] = useState('');
  const [officialVerified, setOfficialVerified] = useState(initialVerified);
  const [verifying, setVerifying] = useState(false);
  const [oauthError, setOauthError] = useState('');
  const [callbackHintUrl, setCallbackHintUrl] = useState('');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setReady(true), 120);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    const handleOAuthMessage = async (event: MessageEvent) => {
      const origin = event.origin;
      if (
        origin !== window.location.origin &&
        !origin.endsWith('.run.app') &&
        !origin.includes('localhost')
      ) {
        return;
      }

      const data = event.data as
        | {
            type?: string;
            code?: string;
            message?: string;
            token?: string;
            user?: {
              id?: string;
              username?: string;
              email?: string;
              verified?: boolean;
            };
          }
        | undefined;

      if (!data || !data.type) return;

      if (data.type === 'DISCORD_OAUTH_ERROR') {
        setVerifying(false);
        setOfficialVerified(false);
        setVerifiedUsername('');
        setSessionToken('');
        setOauthError(data.message || 'Your account is not verified in the official Discord app.');
        return;
      }

      if (data.type === 'DISCORD_OAUTH_SUCCESS' && data.token && data.user?.verified === true) {
        try {
          const verifyRes = await fetch('/api/auth/discord/verify-session', {
            headers: { Authorization: `Bearer ${data.token}` },
          });
          if (!verifyRes.ok) {
            throw new Error('UNVERIFIED_SESSION');
          }
          const verifyJson = (await verifyRes.json()) as {
            valid?: boolean;
            user?: { id?: string; username?: string; email?: string; verified?: boolean };
          };
          if (!verifyJson.valid || verifyJson.user?.verified !== true || !verifyJson.user.username) {
            throw new Error('DISCORD_NOT_VERIFIED');
          }

          const handle = normalizeDiscordUsername(verifyJson.user.username);
          setDiscordUsername(handle);
          if (verifyJson.user.email && !discordContact.trim()) {
            setDiscordContact(verifyJson.user.email);
          }
          setVerifiedUsername(handle);
          setVerifiedDiscordId(verifyJson.user.id || '');
          setSessionToken(data.token);
          setOfficialVerified(true);
          setOauthError('');
          setCallbackHintUrl('');
        } catch {
          setOfficialVerified(false);
          setOauthError('Could not confirm official Discord verification.');
        } finally {
          setVerifying(false);
        }
      }
    };

    window.addEventListener('message', handleOAuthMessage);
    return () => window.removeEventListener('message', handleOAuthMessage);
  }, [discordContact]);

  const handleVerifyWithDiscord = async () => {
    setOauthError('');
    setCallbackHintUrl('');
    setVerifying(true);
    try {
      const qs = new URLSearchParams();
      if (discordUsername.trim()) {
        qs.set('expectedUsername', discordUsername.trim());
      }
      if (discordContact.trim()) {
        qs.set('expectedContact', discordContact.trim());
      }
      const res = await fetch(`/api/auth/discord/url?${qs.toString()}`);
      const json = (await res.json()) as {
        url?: string;
        error?: string;
        callbackUrl?: string;
        message?: string;
      };
      if (!res.ok || !json.url) {
        setVerifying(false);
        if (json.callbackUrl) setCallbackHintUrl(json.callbackUrl);
        setOauthError(
          json.message ||
            'Configure DISCORD_CLIENT_ID and DISCORD_CLIENT_SECRET to verify official Discord accounts.',
        );
        return;
      }

      const authWin = window.open(json.url, 'discord_oauth_verify', 'width=520,height=720');
      if (!authWin) {
        setVerifying(false);
        setOauthError('Please allow popups to complete verification in official Discord.');
      }
    } catch {
      setVerifying(false);
      setOauthError('Connection error while starting official Discord verification.');
    }
  };

  const handleUsernameChange = (next: string) => {
    setDiscordUsername(next);
    if (officialVerified) {
      const cleanNext = next.trim().replace(/^@+/, '').toLowerCase();
      const cleanVerified = verifiedUsername.trim().replace(/^@+/, '').toLowerCase();
      if (cleanNext !== cleanVerified) {
        setOfficialVerified(false);
        setSessionToken('');
      }
    }
  };

  const canEnter = isOfficialDiscordEntryAllowed({
    username: discordUsername,
    contact: discordContact,
    verifiedUsername,
    officialVerified,
  });

  const isFormReadyForVerify =
    isDiscordAccountValid(discordUsername) && isDiscordContactValid(discordContact);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!canEnter) {
      setOauthError('You must verify your account in the official Discord app before entering Grid.');
      return;
    }
    onComplete({
      username: normalizeDiscordUsername(discordUsername),
      contact: discordContact.trim(),
      verified: true,
      discordId: verifiedDiscordId,
      sessionToken,
    });
  };

  return (
    <div className="h-[100dvh] overflow-hidden bg-[#1b1c21] text-white flex flex-col justify-between px-4 sm:px-5 py-3 sm:py-4">
      <header className="max-w-4xl w-full mx-auto flex items-center justify-end gap-2 shrink-0">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-[#14151B] border border-[#3a3c45]">
          <button
            type="button"
            onClick={() => setCoverStep(1)}
            className={`px-2.5 py-0.5 rounded text-[11px] font-medium transition-colors ${
              coverStep === 1 ? 'bg-[#5b6cf2] text-white' : 'text-[#9ca3af] hover:text-white'
            }`}
          >
            Cover 1
          </button>
          <button
            type="button"
            onClick={() => setCoverStep(2)}
            className={`px-2.5 py-0.5 rounded text-[11px] font-medium transition-colors ${
              coverStep === 2 ? 'bg-[#5b6cf2] text-white' : 'text-[#9ca3af] hover:text-white'
            }`}
          >
            Cover 2
          </button>
        </div>
      </header>

      <main
        className={`max-w-lg w-full mx-auto flex-1 min-h-0 flex items-center justify-center transition-all duration-300 ${
          ready ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
        }`}
      >
        {coverStep === 1 ? (
          <div className="w-full h-full flex flex-col items-center justify-evenly text-center py-2">
            <div className="flex flex-col items-center">
              <div className="relative w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center">
                <svg
                  className="absolute inset-0 w-full h-full animate-sweep-spin"
                  viewBox="0 0 140 140"
                  aria-hidden="true"
                >
                  <circle
                    cx="70"
                    cy="70"
                    r="65"
                    fill="none"
                    stroke="#5b6cf2"
                    strokeOpacity="0.14"
                    strokeWidth="3"
                  />
                  <circle
                    cx="70"
                    cy="70"
                    r="65"
                    fill="none"
                    stroke="#5b6cf2"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeDasharray="128 280"
                  />
                </svg>
                <GridLogo size={62} />
              </div>
              <div className="mt-2.5 text-3xl sm:text-4xl font-semibold tracking-tight text-white">Grid</div>
              <div className="mt-0.5 text-[10px] tracking-[0.2em] text-[#9ca3af] uppercase">
                AI EXECUTIVE ASSISTANT
              </div>
            </div>

            <div className="flex flex-col items-center">
              <h1 className="text-3xl sm:text-4xl font-medium leading-[1.12] tracking-tight text-white">
                Your day.
                <br />
                Organized.
                <br />
                <span className="text-[#5b6cf2]">Intelligently.</span>
              </h1>
              <div className="mt-4 flex items-center gap-1.5" aria-hidden="true">
                <span className="w-1.5 h-1.5 rounded-full bg-[#3a3c45]" />
                <span className="w-5 h-1.5 rounded-full bg-[#5b6cf2]" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#3a3c45]" />
              </div>
            </div>

            <div className="w-full max-w-xs space-y-2">
              <button
                type="button"
                onClick={() => setCoverStep(2)}
                className="w-full h-12 rounded-full bg-[#5b6cf2] hover:bg-[#4c5de3] text-sm font-semibold text-white transition-colors"
              >
                Sign In
              </button>
              <p className="text-[11px] text-[#9ca3af] leading-snug">
                Requires an account verified in the official Discord app
              </p>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="w-full h-full flex flex-col items-center justify-evenly py-1"
            noValidate
          >
            <div className="flex flex-col items-center text-center">
              <GridLogo size={48} withSparkle />
              <div className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight text-white">Grid</div>
              <div className="text-xs text-[#9ca3af]">Discord Bot Maker</div>
            </div>

            <div className="w-full rounded-xl bg-[#14151B]/80 border border-[#26282F] px-3 py-2 flex items-center gap-2 text-xs text-[#d1d5db]">
              <ShieldCheck className="w-4 h-4 text-[#22D3EE] shrink-0" />
              <span className="leading-snug">
                Access requires a verified account in the official Discord app.
              </span>
            </div>

            <div className="w-full rounded-2xl bg-[#14151B] border border-[#3a3c45] p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold tracking-wider text-[#22D3EE] uppercase">
                  VERIFIED DISCORD ACCOUNT
                </span>
                {officialVerified && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#22C55E]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Verified
                  </span>
                )}
              </div>

              <div>
                <label htmlFor="discord-username" className="block text-xs font-medium text-[#d1d5db] mb-1">
                  Discord account (@username) *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#5b6cf2] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="discord-username"
                    type="text"
                    required
                    value={discordUsername}
                    onChange={(e) => handleUsernameChange(e.target.value)}
                    placeholder="@discord_user"
                    autoComplete="username"
                    className="w-full h-9 pl-9 pr-3 rounded-xl bg-[#0F1015] border border-[#3a3c45] focus:border-[#5b6cf2] focus:outline-none text-sm text-white placeholder-[#6b7280]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="discord-contact" className="block text-xs font-medium text-[#d1d5db] mb-1">
                  Email or Discord ID *
                </label>
                <div className="relative">
                  <AtSign className="w-4 h-4 text-[#5b6cf2] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="discord-contact"
                    type="text"
                    required
                    value={discordContact}
                    onChange={(e) => {
                      setDiscordContact(e.target.value);
                      if (officialVerified) {
                        setOfficialVerified(false);
                        setSessionToken('');
                      }
                    }}
                    placeholder="name@email.com or 123456789012345678"
                    autoComplete="email"
                    className="w-full h-9 pl-9 pr-3 rounded-xl bg-[#0F1015] border border-[#3a3c45] focus:border-[#5b6cf2] focus:outline-none text-sm text-white placeholder-[#6b7280]"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={handleVerifyWithDiscord}
                disabled={verifying || !isFormReadyForVerify}
                className={`w-full h-9 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                  officialVerified
                    ? 'border-[#22C55E]/40 bg-[#22C55E]/10 text-[#22C55E]'
                    : 'border-[#5b6cf2]/60 bg-[#5b6cf2]/15 hover:bg-[#5b6cf2]/25 text-[#A78BFA]'
                } disabled:opacity-50`}
              >
                {officialVerified ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Verified in official Discord ({verifiedUsername})</span>
                  </>
                ) : (
                  <>
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>
                      {verifying ? 'Verifying with official Discord…' : 'Verify with official Discord app'}
                    </span>
                  </>
                )}
              </button>

              {oauthError && (
                <div className="rounded-lg bg-[#EF4444]/10 border border-[#EF4444]/30 px-2.5 py-1.5 text-[11px] text-[#FCA5A5] space-y-1">
                  <div className="flex items-start gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 text-[#EF4444] shrink-0 mt-0.5" />
                    <span>{oauthError}</span>
                  </div>
                  {callbackHintUrl && (
                    <div className="font-mono text-[10px] text-[#d1d5db] break-all pl-5">
                      Callback URL: {callbackHintUrl}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="w-full space-y-2">
              <button
                type="submit"
                disabled={!canEnter}
                className="w-full h-11 rounded-xl bg-[#5b6cf2] hover:bg-[#4c5de3] disabled:opacity-40 disabled:cursor-not-allowed text-sm font-semibold text-white flex items-center justify-center transition-colors"
              >
                Continue with Discord
              </button>
              <div className="flex items-center justify-between gap-2 text-[11px] text-[#9ca3af]">
                <button
                  type="button"
                  onClick={() => setCoverStep(1)}
                  className="hover:text-white transition-colors"
                >
                  ← Back
                </button>
                <div className="flex items-center gap-1.5 text-[#6b7280]">
                  <Lock className="w-3 h-3 shrink-0" />
                  <span>Official verification required</span>
                </div>
              </div>
            </div>
          </form>
        )}
      </main>

      <footer className="max-w-4xl w-full mx-auto text-center text-[11px] text-[#6b7280] shrink-0">
        Create, Organize, Move Forward. · v2.0
      </footer>
    </div>
  );
}
