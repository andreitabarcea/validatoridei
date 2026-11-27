import React, { useMemo, useState } from 'react';
import { Search, Trash2, Columns3, ArrowLeft, Plus } from 'lucide-react';
import { CRITERIA_LIST } from '../data/criteriaMeta';
import type { BusinessIdeaDossier, FounderProfile } from '../types';
import { formatShortDate, getCriteriaStats } from '../utils/dossierHelpers';
import { DossierView, OverallVerdictText, VerdictStatus } from './DossierView';

interface PortfolioViewProps {
  savedIdeas: BusinessIdeaDossier[];
  profile: FounderProfile;
  activeIdeaId: string | null;
  onSelectIdea: (id: string | null) => void;
  onRemoveIdea: (id: string) => void;
  onToggleSave: (dossier: BusinessIdeaDossier) => void;
  onUpdateDossier: (updated: BusinessIdeaDossier) => void;
  onGoToDiscover: () => void;
}

type FilterMode = 'all' | 'strong' | 'conditional' | 'b2b';

export const PortfolioView: React.FC<PortfolioViewProps> = ({
  savedIdeas,
  profile,
  activeIdeaId,
  onSelectIdea,
  onRemoveIdea,
  onToggleSave,
  onUpdateDossier,
  onGoToDiscover,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<FilterMode>('all');
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [showCompareMatrix, setShowCompareMatrix] = useState(false);

  const filteredIdeas = useMemo(() => {
    return savedIdeas.filter((idea) => {
      if (filter === 'strong' && idea.overallVerdict !== 'strong') return false;
      if (filter === 'conditional' && idea.overallVerdict !== 'conditional') return false;
      if (filter === 'b2b' && !idea.isB2BLabel.toLowerCase().includes('b2b')) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${idea.title} ${idea.tagline} ${idea.category} ${idea.nicheLabel} ${idea.marketLabel}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [savedIdeas, filter, searchQuery]);

  const activeDossier = activeIdeaId
    ? savedIdeas.find((i) => i.id === activeIdeaId) || null
    : null;

  const comparedDossiers = useMemo(
    () => savedIdeas.filter((i) => compareIds.includes(i.id)),
    [savedIdeas, compareIds]
  );

  const toggleCompareId = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  // Single dossier detail view
  if (activeDossier) {
    return (
      <div className="space-y-5">
        <button
          type="button"
          onClick={() => onSelectIdea(null)}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          Înapoi la portofoliul de idei ({savedIdeas.length})
        </button>

        <DossierView
          dossier={activeDossier}
          profile={profile}
          isSaved={true}
          onToggleSave={onToggleSave}
          onUpdateDossier={onUpdateDossier}
        />
      </div>
    );
  }

  // Side-by-side 12-criterion comparison matrix
  if (showCompareMatrix && comparedDossiers.length >= 2) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setShowCompareMatrix(false)}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            Înapoi la listă
          </button>
          <span className="text-xs font-mono tabular-nums text-slate-500">
            Compari {comparedDossiers.length} idei pe toate cele 12 criterii
          </span>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[760px]">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="py-4 px-5 text-xs font-semibold text-slate-500 w-[260px] align-top">
                  Criteriu din șablon
                </th>
                {comparedDossiers.map((idea) => {
                  const stats = getCriteriaStats(idea);
                  return (
                    <th key={idea.id} className="py-4 px-5 align-top border-l border-slate-200">
                      <button
                        type="button"
                        onClick={() => {
                          setShowCompareMatrix(false);
                          onSelectIdea(idea.id);
                        }}
                        className="text-left text-sm font-bold text-slate-900 hover:text-blue-700 transition-colors leading-snug"
                      >
                        {idea.title}
                      </button>
                      <div className="flex items-center gap-2 mt-1.5 text-xs text-slate-500 font-mono tabular-nums">
                        <span>{stats.favorable}/{stats.total} OK</span>
                        <span aria-hidden="true">·</span>
                        <span>{idea.estimatedPriceRange}</span>
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {CRITERIA_LIST.map((meta) => (
                <tr key={meta.key} className="hover:bg-slate-50/50">
                  <td className="py-3.5 px-5 align-top">
                    <div className="text-xs font-mono text-slate-400">
                      {String(meta.index).padStart(2, '0')}
                    </div>
                    <div className="text-xs font-semibold text-slate-800 mt-0.5 leading-snug">
                      {meta.question}
                    </div>
                  </td>
                  {comparedDossiers.map((idea) => {
                    const ev = idea.criteria[meta.key];
                    return (
                      <td key={idea.id} className="py-3.5 px-5 align-top border-l border-slate-100">
                        <VerdictStatus verdict={ev.verdict} />
                        <div className="text-xs font-medium text-slate-800 mt-1.5 leading-snug">
                          {ev.shortAnswer}
                        </div>
                        <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                          {ev.keyTakeaway}
                        </p>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {/* Header & Filters */}
        <div className="p-6 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Portofoliu de idei salvate
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Selectează 2 sau 3 idei pentru a le compara paralel pe toate cele 12 criterii din șablon.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {compareIds.length >= 2 && (
              <button
                type="button"
                onClick={() => setShowCompareMatrix(true)}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
              >
                <Columns3 className="w-4 h-4 shrink-0" aria-hidden="true" />
                Compară ({compareIds.length})
              </button>
            )}
            <button
              type="button"
              onClick={onGoToDiscover}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              Generează idei noi
            </button>
          </div>
        </div>

        {/* Search & Segmented Filter Toolbar */}
        <div className="px-6 py-3.5 bg-slate-50/70 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Caută după nume, nișă sau categorie..."
              className="w-full pl-9 pr-3 py-1.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start sm:self-auto">
            {(
              [
                ['all', 'Toate'],
                ['strong', 'Puternice'],
                ['conditional', 'Cu rezerve'],
                ['b2b', 'Doar B2B'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  filter === key
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* High-Density Data Grid */}
        {savedIdeas.length === 0 ? (
          <div className="p-12 text-center">
            <h2 className="text-base font-semibold text-slate-900">
              Nu ai salvat nicio idee încă
            </h2>
            <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
              Generează idei noi sau evaluează una proprie și apasă „Salvează ideea” pentru a o păstra și compara aici.
            </p>
            <button
              type="button"
              onClick={onGoToDiscover}
              className="mt-5 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors"
            >
              Descoperă primele idei
            </button>
          </div>
        ) : filteredIdeas.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Nicio idee nu corespunde filtrului curent.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[820px]">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-medium text-slate-500 bg-white">
                  <th className="py-3 pl-6 pr-3 w-10">
                    <span className="sr-only">Compară</span>
                  </th>
                  <th className="py-3 px-3">Idee și nișă</th>
                  <th className="py-3 px-3">Verdict</th>
                  <th className="py-3 px-3 text-right">Criterii OK</th>
                  <th className="py-3 px-3">Model / Piață</th>
                  <th className="py-3 px-3 text-right">Preț estimat</th>
                  <th className="py-3 px-3 text-right">Data</th>
                  <th className="py-3 pl-3 pr-6 text-right">Acțiuni</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredIdeas.map((idea) => {
                  const stats = getCriteriaStats(idea);
                  const isChecked = compareIds.includes(idea.id);
                  return (
                    <tr
                      key={idea.id}
                      className="hover:bg-slate-50 transition-colors group"
                    >
                      <td className="py-3.5 pl-6 pr-3 align-middle">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleCompareId(idea.id)}
                          aria-label={`Selectează ${idea.title} pentru comparație`}
                          className="w-4 h-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600 cursor-pointer"
                        />
                      </td>
                      <td className="py-3.5 px-3 align-middle max-w-md">
                        <button
                          type="button"
                          onClick={() => onSelectIdea(idea.id)}
                          className="text-left font-semibold text-slate-900 hover:text-blue-700 transition-colors block truncate max-w-sm"
                        >
                          {idea.title}
                        </button>
                        <div className="text-xs text-slate-500 truncate max-w-sm mt-0.5">
                          {idea.nicheLabel} · {idea.category}
                        </div>
                      </td>
                      <td className="py-3.5 px-3 align-middle whitespace-nowrap">
                        <OverallVerdictText verdict={idea.overallVerdict} />
                      </td>
                      <td className="py-3.5 px-3 align-middle text-right font-mono tabular-nums font-medium text-slate-800 whitespace-nowrap">
                        {stats.favorable} / {stats.total}
                      </td>
                      <td className="py-3.5 px-3 align-middle text-xs text-slate-600 whitespace-nowrap">
                        {idea.isB2BLabel} · {idea.marketLabel}
                      </td>
                      <td className="py-3.5 px-3 align-middle text-right font-mono tabular-nums text-xs font-medium text-slate-800 whitespace-nowrap">
                        {idea.estimatedPriceRange}
                      </td>
                      <td className="py-3.5 px-3 align-middle text-right font-mono tabular-nums text-xs text-slate-500 whitespace-nowrap">
                        {formatShortDate(idea.createdAt)}
                      </td>
                      <td className="py-3.5 pl-3 pr-6 align-middle text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onSelectIdea(idea.id)}
                            className="px-2.5 py-1 text-xs font-medium text-blue-700 hover:bg-blue-50 rounded transition-colors"
                          >
                            Deschide
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setCompareIds((prev) => prev.filter((c) => c !== idea.id));
                              onRemoveIdea(idea.id);
                            }}
                            title="Șterge din portofoliu"
                            className="p-1.5 text-slate-400 hover:text-red-700 hover:bg-red-50 rounded transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
