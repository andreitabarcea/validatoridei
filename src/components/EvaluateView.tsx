import React, { useState } from 'react';
import { Loader2, ArrowRight, SlidersHorizontal } from 'lucide-react';
import { BUDGET_LABELS, HOURS_LABELS } from '../data/criteriaMeta';
import type { BusinessIdeaDossier, FounderProfile } from '../types';
import { evaluateOwnIdea } from '../services/api';
import { DossierView } from './DossierView';

interface EvaluateViewProps {
  profile: FounderProfile;
  evaluatedIdea: BusinessIdeaDossier | null;
  savedIds: Set<string>;
  onEvaluatedIdea: (dossier: BusinessIdeaDossier) => void;
  onToggleSave: (dossier: BusinessIdeaDossier) => void;
  onUpdateDossier: (updated: BusinessIdeaDossier) => void;
  onOpenProfile: () => void;
}

export const EvaluateView: React.FC<EvaluateViewProps> = ({
  profile,
  evaluatedIdea,
  savedIds,
  onEvaluatedIdea,
  onToggleSave,
  onUpdateDossier,
  onOpenProfile,
}) => {
  const [ideaDescription, setIdeaDescription] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ideaDescription.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const dossier = await evaluateOwnIdea({
        ideaDescription,
        targetAudience,
        profile,
      });
      onEvaluatedIdea(dossier);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Eroare la evaluarea ideii.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-xl p-6 lg:p-8"
      >
        <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-slate-200">
          <div className="max-w-2xl">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Evaluează ideea ta prin filtrul celor 12 criterii
            </h1>
            <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
              Descrie proiectul la care te gândești. Vei primi un audit realist și critic pe competiție, problemă reală, diferențiere, resurse, skilluri, preț și distribuție, plus sugestii concrete de pivot.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenProfile}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            Profilul tău
          </button>
        </div>

        <div className="pt-6 space-y-5">
          <div>
            <label htmlFor="idea-desc" className="block text-sm font-medium text-slate-800 mb-2">
              Descrierea ideii / soluției
            </label>
            <textarea
              id="idea-desc"
              rows={4}
              value={ideaDescription}
              onChange={(e) => setIdeaDescription(e.target.value)}
              placeholder="Ex: Vreau să fac o aplicație web cu AI care citește extrasele bancare și facturile din firme mici de transport și calculează automat profitabilitatea per cursă și per șofer..."
              className="w-full px-4 py-3 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              required
            />
          </div>

          <div>
            <label htmlFor="idea-audience" className="block text-sm font-medium text-slate-800 mb-2">
              Cui crezi că i se adresează? (opțional)
            </label>
            <input
              id="idea-audience"
              type="text"
              value={targetAudience}
              onChange={(e) => setTargetAudience(e.target.value)}
              placeholder="Ex: Firme de transport marfă din România cu 5–30 camioane"
              className="w-full px-4 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
            />
          </div>

          <div className="pt-4 border-t border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-medium text-slate-700">Audit raportat la:</span>
              <span>{profile.skills.slice(0, 3).join(', ') || 'Profil general'}</span>
              <span aria-hidden="true">·</span>
              <span>{BUDGET_LABELS[profile.availableBudget]}</span>
              <span aria-hidden="true">·</span>
              <span>{HOURS_LABELS[profile.weeklyHours]}</span>
            </div>

            <button
              type="submit"
              disabled={loading || ideaDescription.trim().length < 10}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                  Audit în desfășurare...
                </>
              ) : (
                <>
                  Evaluează pe cele 12 criterii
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

      {loading && (
        <div className="bg-white border border-slate-200 rounded-xl p-8 space-y-5 animate-pulse">
          <div className="h-7 w-1/2 bg-slate-200 rounded" />
          <div className="h-4 w-3/4 bg-slate-100 rounded" />
          <div className="space-y-3 pt-4">
            {[1, 2, 3, 4, 5].map((n) => (
              <div key={n} className="h-12 bg-slate-100 rounded" />
            ))}
          </div>
        </div>
      )}

      {!loading && evaluatedIdea && (
        <DossierView
          dossier={evaluatedIdea}
          profile={profile}
          isSaved={savedIds.has(evaluatedIdea.id)}
          onToggleSave={onToggleSave}
          onUpdateDossier={onUpdateDossier}
        />
      )}
    </div>
  );
};
