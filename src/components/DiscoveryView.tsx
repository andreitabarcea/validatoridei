import React, { useState } from 'react';
import { Search, SlidersHorizontal, Loader2, ArrowRight } from 'lucide-react';
import { BUDGET_LABELS, DOMAIN_PRESETS, HOURS_LABELS } from '../data/criteriaMeta';
import type { BusinessFocus, BusinessIdeaDossier, FounderProfile, MarketScope } from '../types';
import { generateIdeas } from '../services/api';
import { getCriteriaStats } from '../utils/dossierHelpers';
import { DossierView, OverallVerdictText } from './DossierView';

interface DiscoveryViewProps {
  profile: FounderProfile;
  generatedIdeas: BusinessIdeaDossier[];
  selectedId: string | null;
  savedIds: Set<string>;
  onGeneratedIdeas: (ideas: BusinessIdeaDossier[]) => void;
  onSelectIdea: (id: string) => void;
  onToggleSave: (dossier: BusinessIdeaDossier) => void;
  onUpdateDossier: (updated: BusinessIdeaDossier) => void;
  onOpenProfile: () => void;
}

export const DiscoveryView: React.FC<DiscoveryViewProps> = ({
  profile,
  generatedIdeas,
  selectedId,
  savedIds,
  onGeneratedIdeas,
  onSelectIdea,
  onToggleSave,
  onUpdateDossier,
  onOpenProfile,
}) => {
  const [domainPrompt, setDomainPrompt] = useState('');
  const [marketScope, setMarketScope] = useState<MarketScope>('local_ro');
  const [businessFocus, setBusinessFocus] = useState<BusinessFocus>('b2b');
  const [constraints, setConstraints] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeIdea =
    generatedIdeas.find((item) => item.id === selectedId) || generatedIdeas[0] || null;

  const handleGenerate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const ideas = await generateIdeas({
        domainPrompt,
        marketScope,
        businessFocus,
        constraints,
        profile,
      });
      if (ideas.length === 0) {
        setError('Asistentul nu a returnat nicio idee. Încearcă să reformulezi domeniul.');
        return;
      }
      onGeneratedIdeas(ideas);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Eroare la generarea ideilor.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Discovery Brief Panel */}
      <form
        onSubmit={handleGenerate}
        className="bg-white border border-slate-200 rounded-xl p-6 lg:p-8"
      >
        <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-slate-200">
          <div className="max-w-2xl">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Descoperă idei vandabile pe șablonul tău
            </h1>
            <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
              Descrie o industrie, o problemă sau lasă liber pentru sugestii de nișă. Asistentul generează 3 idei concrete evaluate onest pe toate cele 12 criterii (competiție, resurse, skilluri, B2B, preț și acces la clienți).
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenProfile}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            Editează profilul tău
          </button>
        </div>

        <div className="pt-6 space-y-5">
          {/* Domain Input */}
          <div>
            <label htmlFor="domain-prompt" className="block text-sm font-medium text-slate-800 mb-2">
              Domeniu, industrie sau direcție (opțional)
            </label>
            <div className="relative">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="domain-prompt"
                type="text"
                value={domainPrompt}
                onChange={(e) => setDomainPrompt(e.target.value)}
                placeholder="Ex: automatizări AI pentru clinici dentare, data mining imobiliare, SaaS pentru firme de transport..."
                className="w-full pl-10 pr-4 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
            </div>

            {/* Interactive Domain Presets */}
            <div className="flex flex-wrap gap-2 mt-3">
              {DOMAIN_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setDomainPrompt(preset)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors text-left ${
                    domainPrompt === preset
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-400 hover:bg-white'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {/* Segmented Controls Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 pt-1">
            <div>
              <span className="block text-xs font-medium text-slate-600 mb-2">
                Piață vizată
              </span>
              <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
                {(
                  [
                    ['local_ro', 'România'],
                    ['mixed', 'RO + UE'],
                    ['global', 'Global'],
                  ] as const
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setMarketScope(value)}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      marketScope === value
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-600 mb-2">
                Tip clienți
              </span>
              <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
                {(
                  [
                    ['b2b', 'B2B'],
                    ['b2c_niche', 'Nișă B2C'],
                    ['any', 'Oricare'],
                  ] as const
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setBusinessFocus(value)}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      businessFocus === value
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="constraints-input" className="block text-xs font-medium text-slate-600 mb-2">
                Constrângeri extra (opțional)
              </label>
              <input
                id="constraints-input"
                type="text"
                value={constraints}
                onChange={(e) => setConstraints(e.target.value)}
                placeholder="Ex: abonament recurent, fără vânzări pe teren"
                className="w-full px-3 py-1.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15 h-[38px]"
              />
            </div>
          </div>

          {/* Active Founder Context + Primary CTA */}
          <div className="pt-4 border-t border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-medium text-slate-700">Profil aplicat:</span>
              <span>
                {profile.skills.length > 0 ? profile.skills.slice(0, 4).join(', ') : 'Fără skilluri setate'}
                {profile.skills.length > 4 ? ` +${profile.skills.length - 4}` : ''}
              </span>
              <span aria-hidden="true">·</span>
              <span>Buget {BUDGET_LABELS[profile.availableBudget]}</span>
              <span aria-hidden="true">·</span>
              <span>{HOURS_LABELS[profile.weeklyHours]}</span>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                  Analizez piețe și generez 3 idei...
                </>
              ) : (
                <>
                  Generează 3 idei vandabile
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </>
              )}
            </button>
          </div>
        </div>

        {error && (
          <div className="mt-5 p-4 text-sm text-red-800 bg-red-50 border border-red-200 rounded-lg">
            {error}
          </div>
        )}
      </form>

      {/* Loading Skeleton Matching Dossier Geometry */}
      {loading && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 lg:p-8 space-y-6 animate-pulse">
          <div className="space-y-3">
            <div className="h-4 w-56 bg-slate-200 rounded" />
            <div className="h-8 w-2/3 bg-slate-200 rounded" />
            <div className="h-4 w-full max-w-2xl bg-slate-100 rounded" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 py-4 border-y border-slate-200">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="space-y-2">
                <div className="h-3 w-24 bg-slate-100 rounded" />
                <div className="h-6 w-20 bg-slate-200 rounded" />
              </div>
            ))}
          </div>
          <div className="space-y-4">
            {[1, 2, 3, 4].map((row) => (
              <div key={row} className="grid grid-cols-1 lg:grid-cols-12 gap-4 py-3 border-b border-slate-100">
                <div className="lg:col-span-4 h-5 bg-slate-200 rounded" />
                <div className="lg:col-span-3 h-5 bg-slate-100 rounded" />
                <div className="lg:col-span-5 h-10 bg-slate-100 rounded" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Results Selector Strip + Full Dossier */}
      {!loading && generatedIdeas.length > 0 && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {generatedIdeas.map((idea, index) => {
              const stats = getCriteriaStats(idea);
              const isSelected = activeIdea?.id === idea.id;
              return (
                <button
                  key={idea.id}
                  type="button"
                  onClick={() => onSelectIdea(idea.id)}
                  className={`text-left p-5 rounded-xl border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    isSelected
                      ? 'bg-white border-blue-700 ring-1 ring-blue-700'
                      : 'bg-white border-slate-200 hover:border-slate-400'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-mono tabular-nums text-slate-400">
                      Opțiunea 0{index + 1}
                    </span>
                    <span className="text-xs font-mono tabular-nums font-semibold text-slate-700">
                      {stats.favorable}/{stats.total} OK
                    </span>
                  </div>
                  <div className="text-sm font-semibold text-slate-900 line-clamp-2 leading-snug mb-1.5">
                    {idea.title}
                  </div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 pt-2 border-t border-slate-100 mt-3">
                    <span className="truncate">{idea.isB2BLabel} · {idea.marketLabel}</span>
                    <span className="font-mono tabular-nums text-slate-700 shrink-0">
                      {idea.estimatedPriceRange}
                    </span>
                  </div>
                  <div className="mt-2">
                    <OverallVerdictText verdict={idea.overallVerdict} />
                  </div>
                </button>
              );
            })}
          </div>

          {activeIdea && (
            <DossierView
              dossier={activeIdea}
              profile={profile}
              isSaved={savedIds.has(activeIdea.id)}
              onToggleSave={onToggleSave}
              onUpdateDossier={onUpdateDossier}
            />
          )}
        </div>
      )}
    </div>
  );
};
