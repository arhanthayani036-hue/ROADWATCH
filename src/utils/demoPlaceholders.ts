import type { IssueCategory } from '../types/civic';

function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

export function getCivicIssuePlaceholderImage(category: IssueCategory, label: string): string {
  const palette: Record<IssueCategory, { accent: string; badge: string; detail: string }> = {
    pothole: {
      accent: '#14B8A6',
      badge: 'POTHOLE HAZARD',
      detail: 'M120 205 Q200 175 280 205 Q250 232 150 232 Z',
    },
    damaged_road: {
      accent: '#F59E0B',
      badge: 'SURFACE DAMAGE',
      detail: 'M110 215 L175 185 L210 210 L290 170',
    },
    broken_streetlight: {
      accent: '#0EA5E9',
      badge: 'STREETLIGHT OUTAGE',
      detail: 'M198 75 L198 220 M198 85 L252 85',
    },
    open_drainage: {
      accent: '#EF4444',
      badge: 'OPEN DRAINAGE',
      detail: 'M125 170 H275 V225 H125 Z',
    },
    garbage: {
      accent: '#10B981',
      badge: 'WASTE ACCUMULATION',
      detail: 'M145 215 Q200 145 255 215 Z',
    },
    other: {
      accent: '#6366F1',
      badge: 'PUBLIC HAZARD',
      detail: 'M200 135 L250 220 H150 Z',
    },
  };

  const theme = palette[category];
  const safeLabel = label.replace(/[<>&"]/g, '');

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260" fill="none">
      <rect width="400" height="260" fill="#0B1F3A"/>
      <rect x="0" y="148" width="400" height="112" fill="#132C53"/>
      <path d="M0 175 H400" stroke="#334155" stroke-width="2" stroke-dasharray="12 10"/>
      <path d="${theme.detail}" stroke="${theme.accent}" stroke-width="6" fill="rgba(20,184,166,0.16)" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="20" y="210" width="360" height="30" rx="8" fill="rgba(6, 19, 38, 0.82)"/>
      <text x="32" y="229" fill="#99F6E4" font-family="system-ui,sans-serif" font-size="10.5" font-weight="700" letter-spacing="0.6">${theme.badge} · ${safeLabel}</text>
    </svg>
  `;
  return svgToDataUrl(svg);
}

export function getFictionalMissingAvatar(initials: string, toneIndex = 0): string {
  const tones = ['#0D9488', '#0284C7', '#3B82F6', '#4F46E5'];
  const accent = tones[toneIndex % tones.length];
  const safeInitials = initials.slice(0, 2).toUpperCase().replace(/[^A-Z]/g, 'DM');

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" fill="none">
      <rect width="240" height="240" rx="20" fill="#0F294A"/>
      <circle cx="120" cy="92" r="38" fill="${accent}" fill-opacity="0.28" stroke="${accent}" stroke-width="3"/>
      <path d="M56 206 C56 164 84 144 120 144 C156 144 184 164 184 206" fill="${accent}" fill-opacity="0.22" stroke="${accent}" stroke-width="3"/>
      <text x="120" y="102" text-anchor="middle" fill="#F8FAFC" font-family="system-ui,sans-serif" font-size="26" font-weight="700">${safeInitials}</text>
      <rect x="28" y="18" width="184" height="24" rx="12" fill="rgba(220,38,38,0.22)" stroke="#F87171" stroke-width="1"/>
      <text x="120" y="34" text-anchor="middle" fill="#FECACA" font-family="system-ui,sans-serif" font-size="10" font-weight="700" letter-spacing="0.8">FICTIONAL DEMO PROFILE</text>
    </svg>
  `;
  return svgToDataUrl(svg);
}
