import { AGENTS, type AbilityDef, type AgentId } from '../game/agents';

export function AbilityIcon({
  icon,
  className = 'w-6 h-6',
}: {
  icon: AbilityDef['icon'];
  className?: string;
}) {
  const stroke = 'currentColor';
  switch (icon) {
    case 'spark':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2l2.2 6.2L20 10l-5.8 2.2L12 19l-2.2-6.8L4 10l5.8-1.8L12 2z" fill="currentColor" fillOpacity="0.22" />
          <circle cx="18.5" cy="17.5" r="1.5" fill="currentColor" />
          <circle cx="5.5" cy="5.5" r="1.2" fill="currentColor" />
        </svg>
      );
    case 'heatwall':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.9" strokeLinecap="round">
          <path d="M4 19V9c0-2 2-3 4-1v11" fill="currentColor" fillOpacity="0.18" />
          <path d="M10 19V6c0-2.2 2-3.5 4-1.2V19" fill="currentColor" fillOpacity="0.28" />
          <path d="M16 19v-8c0-2 2-3 4-1v9" fill="currentColor" fillOpacity="0.18" />
          <line x1="2.5" y1="19.5" x2="21.5" y2="19.5" />
        </svg>
      );
    case 'dash':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 15l6-3-2-4 12-1-4 11-2-4-10 5z" fill="currentColor" fillOpacity="0.22" />
          <path d="M3 19h7" />
        </svg>
      );
    case 'armor_ult':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.9" strokeLinejoin="round">
          <path d="M12 2.5L20 6v6.5c0 4.6-3.3 8.1-8 9-4.7-.9-8-4.4-8-9V6l8-3.5z" fill="currentColor" fillOpacity="0.22" />
          <path d="M12 7v8M8.5 11h7" strokeLinecap="round" />
        </svg>
      );
    case 'decoy':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.9" strokeLinecap="round">
          <circle cx="12" cy="12" r="2.5" fill="currentColor" />
          <path d="M7.5 7.5a6.4 6.4 0 000 9" />
          <path d="M16.5 7.5a6.4 6.4 0 010 9" />
          <path d="M4.5 4.5a10.6 10.6 0 000 15" />
          <path d="M19.5 4.5a10.6 10.6 0 010 15" />
        </svg>
      );
    case 'doublejump':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 12l6-6 6 6" />
          <path d="M6 18l6-6 6 6" />
        </svg>
      );
    case 'hook':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 19L17 7" />
          <path d="M12 6h6v6" />
          <circle cx="5" cy="19" r="2.2" fill="currentColor" fillOpacity="0.3" />
          <path d="M9 11l4 4" />
        </svg>
      );
    case 'ghost':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.9" strokeLinejoin="round">
          <path d="M6 19v-7a6 6 0 0112 0v7l-2.5-2-2 2-1.5-2-1.5 2-2-2L6 19z" fill="currentColor" fillOpacity="0.22" />
          <circle cx="9.8" cy="11" r="1.1" fill="currentColor" />
          <circle cx="14.2" cy="11" r="1.1" fill="currentColor" />
        </svg>
      );
    case 'slowpool':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8" strokeLinecap="round">
          <ellipse cx="12" cy="15" rx="8.5" ry="4" fill="currentColor" fillOpacity="0.24" />
          <path d="M12 4.5c2.2 3 3.5 4.9 3.5 6.3a3.5 3.5 0 01-7 0c0-1.4 1.3-3.3 3.5-6.3z" fill="currentColor" fillOpacity="0.35" />
        </svg>
      );
    case 'wave':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 15c2.5-3 5-3 7.5 0s5 3 7.5 0l3-3" />
          <path d="M3 10c2.5-3 5-3 7.5 0s5 3 7.5 0l3-3" />
          <path d="M3 19.5c3-1.5 6-1.5 9 0s6 1.5 9 0" />
        </svg>
      );
    case 'mist':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8" strokeLinecap="round">
          <circle cx="12" cy="12" r="7.5" fill="currentColor" fillOpacity="0.2" />
          <circle cx="12" cy="12" r="3.5" fill="currentColor" fillOpacity="0.3" />
          <path d="M4.5 12h2M17.5 12h2M12 4.5v2M12 17.5v2" />
        </svg>
      );
    case 'flood':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.9" strokeLinecap="round">
          <rect x="3" y="4" width="18" height="16" rx="2" fill="currentColor" fillOpacity="0.14" />
          <path d="M3 12c2.5-2.2 5-2.2 7.5 0s5 2.2 7.5 0l3-1.5" />
          <path d="M3 16c2.5-2.2 5-2.2 7.5 0s5 2.2 7.5 0l3-1.5" />
        </svg>
      );
    case 'magnet':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 5v7a6 6 0 0012 0V5" />
          <line x1="6" y1="9" x2="9" y2="9" />
          <line x1="15" y1="9" x2="18" y2="9" />
          <path d="M12 2v2M10 3l2 2 2-2" />
        </svg>
      );
    case 'slowpulse':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8" strokeLinecap="round">
          <circle cx="12" cy="12" r="2.2" fill="currentColor" />
          <circle cx="12" cy="12" r="5.5" strokeDasharray="3 2" />
          <circle cx="12" cy="12" r="9" />
        </svg>
      );
    case 'veil':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.9" strokeLinecap="round">
          <path d="M4 5l16 14" strokeDasharray="2 2" />
          <rect x="6" y="4" width="12" height="16" rx="1" fill="currentColor" fillOpacity="0.2" />
          <line x1="12" y1="4" x2="12" y2="20" />
        </svg>
      );
    case 'emp':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.9" strokeLinejoin="round">
          <polygon points="12,2.5 20.5,7.2 20.5,16.8 12,21.5 3.5,16.8 3.5,7.2" fill="currentColor" fillOpacity="0.18" />
          <path d="M13 7l-4 5h4l-2 5 5-6h-4l1-4z" fill="currentColor" />
        </svg>
      );
    case 'flare':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.9" strokeLinecap="round">
          <circle cx="12" cy="12" r="3.5" fill="currentColor" fillOpacity="0.3" />
          <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.2 2.2M16.5 16.5l2.2 2.2M18.7 5.3l-2.2 2.2M7.5 16.5l-2.2 2.2" />
        </svg>
      );
    case 'dart':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 20L19 5" />
          <path d="M13 5h6v6" />
          <path d="M4 20l2-5 3 3-5 2z" fill="currentColor" />
        </svg>
      );
    case 'dog':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
          <path d="M4 16l2-6 4-2 5-3 3 3 2 1-1 3-3 1-1 3H4z" fill="currentColor" fillOpacity="0.2" />
          <line x1="7" y1="16" x2="6" y2="20" />
          <line x1="14" y1="16" x2="15" y2="20" />
          <circle cx="16.5" cy="9.5" r="0.9" fill="currentColor" />
        </svg>
      );
    case 'reveal':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.9" strokeLinejoin="round">
          <path d="M2.5 12S6.5 6 12 6s9.5 6 9.5 6-4 6-9.5 6-9.5-6-9.5-6z" fill="currentColor" fillOpacity="0.18" />
          <circle cx="12" cy="12" r="2.8" fill="currentColor" />
        </svg>
      );
    case 'tripwire':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.9" strokeLinecap="round">
          <circle cx="4.5" cy="12" r="2" fill="currentColor" />
          <circle cx="19.5" cy="12" r="2" fill="currentColor" />
          <line x1="6.5" y1="12" x2="17.5" y2="12" strokeDasharray="3 2" />
          <path d="M12 8v8" />
        </svg>
      );
    case 'sensor':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.9" strokeLinecap="round">
          <path d="M5 19V5h14v14" fill="currentColor" fillOpacity="0.12" />
          <circle cx="12" cy="11" r="2.2" fill="currentColor" />
          <path d="M8.5 14.5a5 5 0 017 0" />
        </svg>
      );
    case 'barrier':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.8" strokeLinejoin="round">
          <rect x="3" y="6" width="18" height="12" rx="1" fill="currentColor" fillOpacity="0.22" />
          <line x1="9" y1="6" x2="9" y2="18" />
          <line x1="15" y1="6" x2="15" y2="18" />
          <line x1="3" y1="12" x2="21" y2="12" />
        </svg>
      );
    case 'lockdown':
    default:
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke={stroke} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <rect x="5" y="11" width="14" height="9.5" rx="1.5" fill="currentColor" fillOpacity="0.25" />
          <path d="M8 11V8a4 4 0 018 0v3" />
          <circle cx="12" cy="15.8" r="1.4" fill="currentColor" />
        </svg>
      );
  }
}

function intToHex(n: number): string {
  return `#${n.toString(16).padStart(6, '0')}`;
}

export function AgentPortrait({
  agentId,
  size = 40,
  teamColor,
  alive = true,
  className = '',
}: {
  agentId: AgentId;
  size?: number;
  teamColor?: string;
  alive?: boolean;
  className?: string;
}) {
  const agent = AGENTS[agentId];
  const skin = intToHex(agent.skinInt);
  const hair = intToHex(agent.hairInt);
  const primary = agent.primaryColor;
  const secondary = agent.secondaryColor;
  const accent = teamColor ?? primary;

  return (
    <div
      className={`relative overflow-hidden shrink-0 border ${className}`}
      style={{
        width: size,
        height: size,
        borderColor: alive ? accent : 'rgba(148,163,184,0.35)',
        background: `linear-gradient(155deg, ${secondary} 0%, #0d141b 100%)`,
        opacity: alive ? 1 : 0.42,
        filter: alive ? 'none' : 'grayscale(0.9)',
      }}
    >
      <svg viewBox="0 0 64 64" width={size} height={size} aria-label={agent.name}>
        {/* Faixa geométrica de fundo */}
        <polygon points="0,48 64,20 64,64 0,64" fill={primary} fillOpacity="0.28" />
        <polygon points="0,0 26,0 8,64 0,64" fill={accent} fillOpacity="0.16" />

        {/* Ombros / jaqueta tática */}
        <path d="M10 64 C11 49, 20 44, 32 44 C44 44, 53 49, 54 64 Z" fill={secondary} />
        <path d="M17 64 L22 46 L32 52 L42 46 L47 64 Z" fill={primary} fillOpacity="0.88" />
        <path d="M26 44 L32 50 L38 44" fill="none" stroke="#e2e8f0" strokeWidth="1.5" strokeOpacity="0.65" />

        {/* Pescoço */}
        <rect x="27" y="36" width="10" height="10" rx="3" fill={skin} />
        <rect x="27" y="36" width="10" height="4" fill="#000000" fillOpacity="0.18" />

        {/* Cabelo / trás */}
        {agent.hairStyle === 'bun' && <circle cx="32" cy="12" r="7.5" fill={hair} />}
        {agent.hairStyle === 'ponytail' && (
          <path d="M40 16 C51 18, 53 31, 47 41 C43 35, 42 26, 38 22 Z" fill={hair} />
        )}
        {agent.hairStyle === 'braids' && (
          <>
            <rect x="17" y="20" width="5.5" height="22" rx="2.5" fill={hair} />
            <rect x="41.5" y="20" width="5.5" height="22" rx="2.5" fill={hair} />
          </>
        )}

        {/* Rosto */}
        <path d="M20 22 C20 14, 25 11, 32 11 C39 11, 44 14, 44 22 L43 30 C42 36, 37 40, 32 40 C27 40, 22 36, 21 30 Z" fill={skin} />

        {/* Orelhas */}
        <circle cx="20" cy="27" r="2.6" fill={skin} />
        <circle cx="44" cy="27" r="2.6" fill={skin} />

        {/* Olhos e sobrancelhas */}
        <rect x="24" y="23.2" width="5.2" height="1.6" rx="0.8" fill={hair} />
        <rect x="34.8" y="23.2" width="5.2" height="1.6" rx="0.8" fill={hair} />
        <circle cx="26.8" cy="26.8" r="1.45" fill="#111827" />
        <circle cx="37.2" cy="26.8" r="1.45" fill="#111827" />
        <path d="M29.5 33.4 Q32 34.4 34.5 33.4" fill="none" stroke="#5b3423" strokeWidth="1.3" strokeLinecap="round" />

        {/* Cabelo frontal / acessórios únicos */}
        {agent.hairStyle === 'visor' ? (
          <>
            <path d="M19 22 C19 13, 25 10, 32 10 C39 10, 45 13, 45 22 L42 18 L22 18 Z" fill={hair} />
            <rect x="21" y="23" width="22" height="6.2" rx="2.5" fill={primary} fillOpacity="0.92" stroke="#0f172a" strokeWidth="1.2" />
            <line x1="23" y1="25" x2="36" y2="25" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="1.1" />
          </>
        ) : agent.hairStyle === 'cap' ? (
          <>
            <path d="M18 20 C18 11, 24 8.5, 32 8.5 C40 8.5, 46 11, 46 20 Z" fill={secondary} />
            <path d="M17 19.5 L47 19.5 L45 22.8 L19 22.8 Z" fill={primary} />
            <rect x="28" y="13" width="8" height="3.2" fill={primary} />
          </>
        ) : (
          <path d="M19.5 22 C19.5 13.2, 24.5 10, 32 10 C39.5 10, 44.5 13.2, 44.5 22 C41 17.5, 36.5 16.5, 32 18.2 C27 16.5, 22.8 18, 19.5 22 Z" fill={hair} />
        )}

        {/* Emblema X sutil se abatido */}
        {!alive && (
          <g stroke="#ef4444" strokeWidth="3.5" strokeLinecap="round">
            <line x1="16" y1="16" x2="48" y2="48" />
            <line x1="48" y1="16" x2="16" y2="48" />
          </g>
        )}
      </svg>
    </div>
  );
}
