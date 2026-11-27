import React, { useState, useRef } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Globe,
  Bookmark,
  BookmarkCheck,
  Copy,
  Check,
  Send,
  ExternalLink,
  Loader2,
  MessageSquare,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { CHAPTERS, CRITERIA_LIST } from '../data/criteriaMeta';
import type {
  BusinessIdeaDossier,
  ChatMessage,
  CriterionKey,
  CriterionVerdict,
  FounderProfile,
} from '../types';
import {
  dossierToMarkdown,
  formatShortDate,
  getCriteriaStats,
  getCriterionVerdictLabel,
  getOverallVerdictLabel,
} from '../utils/dossierHelpers';
import { researchCompetitorsLive, sendIdeaChatMessage } from '../services/api';

interface DossierViewProps {
  dossier: BusinessIdeaDossier;
  profile: FounderProfile;
  isSaved: boolean;
  onToggleSave: (dossier: BusinessIdeaDossier) => void;
  onUpdateDossier: (updated: BusinessIdeaDossier) => void;
}

const VERDICT_CYCLE: CriterionVerdict[] = ['favorable', 'caution', 'risk'];

const QUICK_PROMPTS = [
  'Cum ajung concret la primii 10 clienți în 14 zile?',
  'Propune un MVP realizabil în 2 săptămâni',
  'Scrie un mesaj de cold outreach pentru decident',
  'Cum pot testa disponibilitatea de plată înainte de cod?',
];

export function VerdictStatus({ verdict }: { verdict: CriterionVerdict }) {
  if (verdict === 'favorable') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 whitespace-nowrap shrink-0">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        {getCriterionVerdictLabel(verdict)}
      </span>
    );
  }
  if (verdict === 'caution') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 whitespace-nowrap shrink-0">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        {getCriterionVerdictLabel(verdict)}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 whitespace-nowrap shrink-0">
      <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      {getCriterionVerdictLabel(verdict)}
    </span>
  );
}

export function OverallVerdictText({ verdict }: { verdict: BusinessIdeaDossier['overallVerdict'] }) {
  if (verdict === 'strong') {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 whitespace-nowrap shrink-0">
        <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
        {getOverallVerdictLabel(verdict)}
      </span>
    );
  }
  if (verdict === 'conditional') {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-700 whitespace-nowrap shrink-0">
        <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
        {getOverallVerdictLabel(verdict)}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-red-700 whitespace-nowrap shrink-0">
      <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
      {getOverallVerdictLabel(verdict)}
    </span>
  );
}

export const DossierView: React.FC<DossierViewProps> = ({
  dossier,
  profile,
  isSaved,
  onToggleSave,
  onUpdateDossier,
}) => {
  const [copied, setCopied] = useState(false);
  const [researchLoading, setResearchLoading] = useState(false);
  const [researchError, setResearchError] = useState<string | null>(null);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [collapsedChapters, setCollapsedChapters] = useState<Record<number, boolean>>({});
  const chatSectionRef = useRef<HTMLDivElement>(null);

  const stats = getCriteriaStats(dossier);
  const chatHistory = dossier.chatHistory || [];

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(dossierToMarkdown(dossier));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleLiveResearch = async () => {
    setResearchLoading(true);
    setResearchError(null);
    try {
      const research = await researchCompetitorsLive(dossier);
      onUpdateDossier({
        ...dossier,
        liveResearch: research,
      });
    } catch (err) {
      setResearchError(err instanceof Error ? err.message : 'Nu am putut realiza cercetarea web.');
    } finally {
      setResearchLoading(false);
    }
  };

  const handleCycleCriterionVerdict = (key: CriterionKey) => {
    const current = dossier.criteria[key];
    const nextIdx = (VERDICT_CYCLE.indexOf(current.verdict) + 1) % VERDICT_CYCLE.length;
    const nextVerdict = VERDICT_CYCLE[nextIdx];
    onUpdateDossier({
      ...dossier,
      criteria: {
        ...dossier.criteria,
        [key]: {
          ...current,
          verdict: nextVerdict,
        },
      },
    });
  };

  const handleNotesChange = (value: string) => {
    onUpdateDossier({
      ...dossier,
      userNotes: value,
    });
  };

  const handleSendChat = async (textOverride?: string) => {
    const messageText = (textOverride ?? chatInput).trim();
    if (!messageText || chatLoading) return;

    const userMsg: ChatMessage = {
      id: `msg_${Date.now()}_u`,
      role: 'user',
      content: messageText,
      createdAt: new Date().toISOString(),
    };

    const nextHistory = [...chatHistory, userMsg];
    onUpdateDossier({ ...dossier, chatHistory: nextHistory });
    if (!textOverride) setChatInput('');
    setChatLoading(true);
    setChatError(null);

    try {
      const reply = await sendIdeaChatMessage({
        idea: dossier,
        profile,
        messages: chatHistory,
        userMessage: messageText,
      });

      const assistantMsg: ChatMessage = {
        id: `msg_${Date.now()}_a`,
        role: 'assistant',
        content: reply,
        createdAt: new Date().toISOString(),
      };
      onUpdateDossier({
        ...dossier,
        chatHistory: [...nextHistory, assistantMsg],
      });
    } catch (err) {
      setChatError(err instanceof Error ? err.message : 'Eroare la răspunsul asistentului.');
    } finally {
      setChatLoading(false);
    }
  };

  const toggleChapter = (chapterId: number) => {
    setCollapsedChapters((prev) => ({
      ...prev,
      [chapterId]: !prev[chapterId],
    }));
  };

  const scrollToChat = () => {
    chatSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      {/* Header Zone */}
      <div className="p-6 lg:p-8 border-b border-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500">
            <span className="font-medium text-slate-700">{dossier.category}</span>
            <span aria-hidden="true">·</span>
            <span>{dossier.isB2BLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{dossier.marketLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{dossier.nicheLabel}</span>
            {dossier.source === 'example' && (
              <>
                <span aria-hidden="true">·</span>
                <span>Exemplu de referință</span>
              </>
            )}
          </div>
          <OverallVerdictText verdict={dossier.overallVerdict} />
        </div>

        <h2 className="text-2xl lg:text-[28px] font-bold tracking-tight text-slate-900 leading-snug mb-2">
          {dossier.title}
        </h2>
        <p className="text-base text-slate-600 leading-relaxed max-w-3xl mb-6">
          {dossier.tagline}
        </p>

        {/* Key Quantitative Strip — Tabular Numerals, No Nested Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 py-4 border-y border-slate-200 mb-6">
          <div>
            <div className="text-xs text-slate-500 mb-1">Criterii favorabile</div>
            <div className="font-mono tabular-nums text-lg font-semibold text-slate-900">
              {stats.favorable} / {stats.total}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 mb-1">Atenție / Risc</div>
            <div className="font-mono tabular-nums text-lg font-semibold text-slate-900">
              <span className="text-amber-700">{stats.caution}</span>
              <span className="text-slate-300 mx-1.5">/</span>
              <span className="text-red-700">{stats.risk}</span>
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 mb-1">Preț estimat</div>
            <div className="font-mono tabular-nums text-lg font-semibold text-slate-900">
              {dossier.estimatedPriceRange}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 mb-1">Evaluat la</div>
            <div className="font-mono tabular-nums text-sm font-medium text-slate-700 pt-1">
              {formatShortDate(dossier.createdAt)}
            </div>
          </div>
        </div>

        <p className="text-sm text-slate-700 leading-relaxed max-w-4xl mb-6">
          {dossier.executiveSummary}
        </p>

        {/* Action Toolbar */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onToggleSave(dossier)}
            className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1 ${
              isSaved
                ? 'bg-slate-900 text-white hover:bg-slate-800'
                : 'bg-blue-700 text-white hover:bg-blue-800'
            }`}
          >
            {isSaved ? (
              <>
                <BookmarkCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                Salvată în portofoliu
              </>
            ) : (
              <>
                <Bookmark className="w-4 h-4 shrink-0" aria-hidden="true" />
                Salvează ideea
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleLiveResearch}
            disabled={researchLoading}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1"
          >
            {researchLoading ? (
              <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
            ) : (
              <Globe className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            {dossier.liveResearch ? 'Actualizează cercetare web' : 'Verifică competitori pe web'}
          </button>

          <button
            type="button"
            onClick={scrollToChat}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1"
          >
            <MessageSquare className="w-4 h-4 shrink-0" aria-hidden="true" />
            Rafinează cu asistentul
          </button>

          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                Copiat Markdown
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
                Copiază Markdown
              </>
            )}
          </button>
        </div>

        {researchError && (
          <div className="mt-4 p-3.5 text-sm text-red-800 bg-red-50 border border-red-200 rounded-lg">
            {researchError}
          </div>
        )}
      </div>

      {/* Live Google Search Competitor Research Panel */}
      {dossier.liveResearch && (
        <div className="p-6 lg:p-8 bg-slate-50/70 border-b border-slate-200">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h3 className="text-base font-semibold text-slate-900">
              Cercetare live competitori (Google Search)
            </h3>
            <span className="text-xs font-mono tabular-nums text-slate-500">
              Verificat {formatShortDate(dossier.liveResearch.researchedAt)}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-5">
            <div>
              <h4 className="text-xs font-semibold text-slate-500 mb-2">Plan internațional</h4>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {dossier.liveResearch.internationalFindings}
              </p>
            </div>
            <div>
              <h4 className="text-xs font-semibold text-slate-500 mb-2">Plan local (România / regiune)</h4>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {dossier.liveResearch.localFindings || 'Nu au fost identificate detalii locale suplimentare.'}
              </p>
            </div>
          </div>

          {dossier.liveResearch.summary && (
            <div className="pt-4 border-t border-slate-200 mb-4">
              <h4 className="text-xs font-semibold text-slate-500 mb-1.5">Concluzie competitivă</h4>
              <p className="text-sm text-slate-800 leading-relaxed">
                {dossier.liveResearch.summary}
              </p>
            </div>
          )}

          {dossier.liveResearch.sources.length > 0 && (
            <div className="pt-3 border-t border-slate-200">
              <div className="text-xs font-medium text-slate-500 mb-2">Surse web verificate</div>
              <div className="flex flex-wrap gap-x-5 gap-y-2">
                {dossier.liveResearch.sources.map((src, idx) => (
                  <a
                    key={`${src.uri}_${idx}`}
                    href={src.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-900 hover:underline max-w-xs truncate"
                  >
                    <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span className="truncate">{src.title}</span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Full 12-Criterion Template Breakdown */}
      <div className="p-6 lg:p-8 border-b border-slate-200">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-6">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">
              Evaluare completă pe șablonul în 12 criterii
            </h3>
            <p className="text-sm text-slate-500 mt-0.5">
              Poți face clic pe verdictul oricărui criteriu pentru a-l ajusta manual după propria ta analiză.
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-500">
            12 / 12 completate
          </span>
        </div>

        <div className="space-y-8">
          {CHAPTERS.map((chapter) => {
            const chapterCriteria = CRITERIA_LIST.filter((c) => c.chapter === chapter.id);
            const isCollapsed = !!collapsedChapters[chapter.id];
            const chapterFav = chapterCriteria.filter(
              (c) => dossier.criteria[c.key]?.verdict === 'favorable'
            ).length;

            return (
              <section key={chapter.id}>
                <button
                  type="button"
                  onClick={() => toggleChapter(chapter.id)}
                  className="w-full flex items-center justify-between gap-4 pb-3 border-b border-slate-200 text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
                >
                  <div>
                    <h4 className="text-base font-semibold text-slate-900 group-hover:text-blue-700 transition-colors">
                      <span className="font-mono text-slate-400 mr-2">{chapter.number}</span>
                      {chapter.title}
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">{chapter.description}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs font-mono tabular-nums text-slate-500">
                      {chapterFav}/{chapterCriteria.length} favorabile
                    </span>
                    {isCollapsed ? (
                      <ChevronDown className="w-4 h-4 text-slate-400" aria-hidden="true" />
                    ) : (
                      <ChevronUp className="w-4 h-4 text-slate-400" aria-hidden="true" />
                    )}
                  </div>
                </button>

                {!isCollapsed && (
                  <div className="divide-y divide-slate-100">
                    {chapterCriteria.map((meta) => {
                      const ev = dossier.criteria[meta.key];
                      if (!ev) return null;
                      return (
                        <div
                          key={meta.key}
                          className="py-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start hover:bg-slate-50/60 transition-colors px-2 -mx-2 rounded-lg"
                        >
                          {/* Question Column */}
                          <div className="lg:col-span-4">
                            <div className="flex items-start gap-2.5">
                              <span className="font-mono tabular-nums text-xs font-medium text-slate-400 pt-0.5 shrink-0">
                                {String(meta.index).padStart(2, '0')}
                              </span>
                              <div>
                                <div className="text-sm font-semibold text-slate-900 leading-snug">
                                  {meta.question}
                                </div>
                                <div className="text-xs text-slate-500 mt-1 leading-relaxed">
                                  {meta.subHint}
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Verdict & Short Answer Column */}
                          <div className="lg:col-span-3 flex flex-col items-start gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleCycleCriterionVerdict(meta.key)}
                              title="Clic pentru a schimba verdictul acestui criteriu"
                              className="px-2 py-1 -ml-2 rounded-md hover:bg-slate-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                            >
                              <VerdictStatus verdict={ev.verdict} />
                            </button>
                            <div className="text-sm font-medium text-slate-800 leading-snug">
                              {ev.shortAnswer}
                            </div>
                          </div>

                          {/* Deep Analysis & Takeaway Column */}
                          <div className="lg:col-span-5 space-y-2">
                            <p className="text-sm text-slate-600 leading-relaxed">
                              {ev.analysis}
                            </p>
                            {ev.keyTakeaway && (
                              <p className="text-xs font-medium text-slate-800 pt-1">
                                Concluzie: <span className="font-normal text-slate-600">{ev.keyTakeaway}</span>
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      </div>

      {/* Actionable Synthesis: Next Steps, Blind Spots, Pivots */}
      <div className="p-6 lg:p-8 border-b border-slate-200 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 mb-3">
            Primii pași de validare (7–14 zile)
          </h3>
          <ol className="space-y-2.5 text-sm text-slate-600 leading-relaxed list-decimal list-inside">
            {dossier.firstValidationSteps.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-slate-900 mb-3">
            Puncte oarbe și riscuri reale
          </h3>
          <ul className="space-y-2.5 text-sm text-slate-600 leading-relaxed list-disc list-inside">
            {dossier.blindSpots.map((spot, i) => (
              <li key={i}>{spot}</li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-slate-900 mb-3">
            Sugestii de pivot sau rafinare
          </h3>
          <ul className="space-y-2.5 text-sm text-slate-600 leading-relaxed list-disc list-inside">
            {dossier.pivotSuggestions.map((pivot, i) => (
              <li key={i}>{pivot}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* Founder Notes */}
      <div className="p-6 lg:p-8 border-b border-slate-200">
        <label htmlFor={`notes-${dossier.id}`} className="block text-sm font-semibold text-slate-900 mb-2">
          Notele tale despre această idee
        </label>
        <textarea
          id={`notes-${dossier.id}`}
          rows={3}
          value={dossier.userNotes || ''}
          onChange={(e) => handleNotesChange(e.target.value)}
          placeholder="Adaugă observații proprii, contacte din industrie, ipoteze de preț sau idei de diferențiere..."
          className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15 transition-colors"
        />
      </div>

      {/* Contextual Strategist Chat */}
      <div ref={chatSectionRef} className="p-6 lg:p-8 bg-slate-50/50">
        <div className="mb-4">
          <h3 className="text-base font-semibold text-slate-900">
            Asistent strategic pentru această idee
          </h3>
          <p className="text-sm text-slate-500 mt-0.5">
            Pune întrebări punctuale despre MVP, achiziția primilor clienți, preț sau diferențiere. Asistentul are întregul dosar în context.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 mb-5">
          {QUICK_PROMPTS.map((q) => (
            <button
              key={q}
              type="button"
              disabled={chatLoading}
              onClick={() => handleSendChat(q)}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:border-slate-400 hover:text-slate-900 disabled:opacity-50 transition-colors text-left"
            >
              {q}
            </button>
          ))}
        </div>

        {chatHistory.length > 0 && (
          <div className="space-y-4 mb-5 max-h-[420px] overflow-y-auto pr-1">
            {chatHistory.map((msg) => (
              <div
                key={msg.id}
                className={`p-4 rounded-lg text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-slate-900 text-white ml-8 lg:ml-24'
                    : 'bg-white border border-slate-200 text-slate-800 mr-4 lg:mr-16 whitespace-pre-line'
                }`}
              >
                <div
                  className={`text-xs font-medium mb-1 ${
                    msg.role === 'user' ? 'text-slate-300' : 'text-slate-400'
                  }`}
                >
                  {msg.role === 'user' ? 'Tu' : 'Asistent Validor'}
                </div>
                <div>{msg.content}</div>
              </div>
            ))}
          </div>
        )}

        {chatError && (
          <div className="mb-4 p-3 text-sm text-red-800 bg-red-50 border border-red-200 rounded-lg">
            {chatError}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendChat();
          }}
          className="flex flex-col sm:flex-row gap-2.5"
        >
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder="Ex: Ce 3 întrebări să pun în primul apel de validare cu un client?"
            className="flex-1 px-4 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
          />
          <button
            type="submit"
            disabled={chatLoading || !chatInput.trim()}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1"
          >
            {chatLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                Se gândește...
              </>
            ) : (
              <>
                <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
                Trimite
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
