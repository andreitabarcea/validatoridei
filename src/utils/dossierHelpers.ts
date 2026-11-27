import { CHAPTERS, CRITERIA_LIST } from '../data/criteriaMeta';
import type { BusinessIdeaDossier, CriterionVerdict, FounderProfile, OverallVerdict } from '../types';

export interface VerdictStats {
  favorable: number;
  caution: number;
  risk: number;
  total: number;
}

export function getCriteriaStats(dossier: BusinessIdeaDossier): VerdictStats {
  let favorable = 0;
  let caution = 0;
  let risk = 0;

  for (const meta of CRITERIA_LIST) {
    const c = dossier.criteria[meta.key];
    if (!c) continue;
    if (c.verdict === 'favorable') favorable += 1;
    else if (c.verdict === 'caution') caution += 1;
    else risk += 1;
  }

  return { favorable, caution, risk, total: CRITERIA_LIST.length };
}

export function getCriterionVerdictLabel(verdict: CriterionVerdict): string {
  if (verdict === 'favorable') return 'Favorabil';
  if (verdict === 'caution') return 'Atenție';
  return 'Risc';
}

export function getOverallVerdictLabel(verdict: OverallVerdict): string {
  if (verdict === 'strong') return 'Potențial puternic';
  if (verdict === 'conditional') return 'Validare cu rezerve';
  return 'Risc ridicat';
}

export function formatShortDate(iso: string): string {
  try {
    const d = new Date(iso);
    return new Intl.DateTimeFormat('ro-RO', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(d);
  } catch {
    return iso;
  }
}

export function dossierToMarkdown(dossier: BusinessIdeaDossier): string {
  const stats = getCriteriaStats(dossier);
  const lines: string[] = [
    `# ${dossier.title}`,
    '',
    `> ${dossier.tagline}`,
    '',
    `- **Verdict:** ${getOverallVerdictLabel(dossier.overallVerdict)} (${stats.favorable}/${stats.total} criterii favorabile, ${stats.caution} atenție, ${stats.risk} risc)`,
    `- **Model & Piață:** ${dossier.isB2BLabel} · ${dossier.marketLabel} · ${dossier.nicheLabel}`,
    `- **Preț estimat:** ${dossier.estimatedPriceRange}`,
    '',
    '## Sinteză',
    dossier.executiveSummary,
    '',
    '## Evaluare pe șablonul în 12 criterii',
    '',
  ];

  for (const chapter of CHAPTERS) {
    lines.push(`### ${chapter.number} ${chapter.title}`);
    lines.push('');
    const items = CRITERIA_LIST.filter((c) => c.chapter === chapter.id);
    for (const meta of items) {
      const ev = dossier.criteria[meta.key];
      lines.push(`**${String(meta.index).padStart(2, '0')}. ${meta.question}** — *${getCriterionVerdictLabel(ev.verdict)}*`);
      lines.push(`- Răspuns scurt: ${ev.shortAnswer}`);
      lines.push(`- Analiză: ${ev.analysis}`);
      lines.push(`- Concluzie cheie: ${ev.keyTakeaway}`);
      lines.push('');
    }
  }

  if (dossier.firstValidationSteps.length > 0) {
    lines.push('## Primii pași de validare (7–14 zile)');
    dossier.firstValidationSteps.forEach((step, idx) => {
      lines.push(`${idx + 1}. ${step}`);
    });
    lines.push('');
  }

  if (dossier.blindSpots.length > 0) {
    lines.push('## Riscuri și puncte oarbe');
    dossier.blindSpots.forEach((spot) => {
      lines.push(`- ${spot}`);
    });
    lines.push('');
  }

  if (dossier.pivotSuggestions.length > 0) {
    lines.push('## Sugestii de pivot / îmbunătățire');
    dossier.pivotSuggestions.forEach((pivot) => {
      lines.push(`- ${pivot}`);
    });
    lines.push('');
  }

  if (dossier.userNotes?.trim()) {
    lines.push('## Notele fondatorului');
    lines.push(dossier.userNotes.trim());
    lines.push('');
  }

  return lines.join('\n');
}

const STORAGE_IDEAS_KEY = 'validor_saved_ideas_v1';
const STORAGE_PROFILE_KEY = 'validor_founder_profile_v1';

export function loadSavedIdeas(fallback: BusinessIdeaDossier[]): BusinessIdeaDossier[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_IDEAS_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function persistSavedIdeas(ideas: BusinessIdeaDossier[]): void {
  try {
    window.localStorage.setItem(STORAGE_IDEAS_KEY, JSON.stringify(ideas));
  } catch {
    // Ignore storage quota issues
  }
}

export function loadFounderProfile(fallback: FounderProfile): FounderProfile {
  try {
    const raw = window.localStorage.getItem(STORAGE_PROFILE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      return { ...fallback, ...parsed };
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export function persistFounderProfile(profile: FounderProfile): void {
  try {
    window.localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota issues
  }
}
