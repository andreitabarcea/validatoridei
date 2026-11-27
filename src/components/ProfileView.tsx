import React, { useState } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import {
  AVAILABLE_SKILLS,
  BUDGET_LABELS,
  DEFAULT_FOUNDER_PROFILE,
  HOURS_LABELS,
  TEAM_LABELS,
} from '../data/criteriaMeta';
import type { FounderProfile } from '../types';

interface ProfileViewProps {
  profile: FounderProfile;
  onSaveProfile: (next: FounderProfile) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({ profile, onSaveProfile }) => {
  const [draft, setDraft] = useState<FounderProfile>(profile);
  const [savedNotice, setSavedNotice] = useState(false);

  const toggleSkill = (skill: string) => {
    setDraft((prev) => {
      const exists = prev.skills.includes(skill);
      return {
        ...prev,
        skills: exists ? prev.skills.filter((s) => s !== skill) : [...prev.skills, skill],
      };
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile(draft);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2200);
  };

  const handleReset = () => {
    setDraft(DEFAULT_FOUNDER_PROFILE);
    onSaveProfile(DEFAULT_FOUNDER_PROFILE);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2200);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-slate-200 rounded-xl overflow-hidden max-w-4xl"
    >
      <div className="p-6 lg:p-8 border-b border-slate-200">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Profilul tău de fondator
        </h1>
        <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
          Aceste date sunt folosite automat de asistent pentru a evalua realist criteriul 06 (Resurse pentru dezvoltare și mentenanță) și criteriul 07 (Am skillurile necesare?).
        </p>
      </div>

      <div className="p-6 lg:p-8 space-y-8">
        {/* Skills Selection */}
        <div>
          <h2 className="text-sm font-semibold text-slate-900 mb-1">
            Skillurile tale actuale
          </h2>
          <p className="text-xs text-slate-500 mb-3">
            Selectează zonele pe care le poți acoperi singur sau în echipă fără outsourcing costisitor.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {AVAILABLE_SKILLS.map((skill) => {
              const selected = draft.skills.includes(skill);
              return (
                <button
                  key={skill}
                  type="button"
                  onClick={() => toggleSkill(skill)}
                  className={`flex items-center justify-between px-3.5 py-2.5 text-sm font-medium rounded-lg border text-left transition-colors ${
                    selected
                      ? 'bg-blue-50/70 border-blue-700 text-slate-900'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-slate-400'
                  }`}
                >
                  <span>{skill}</span>
                  {selected && <Check className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />}
                </button>
              );
            })}
          </div>

          <div className="mt-4">
            <label htmlFor="custom-skills" className="block text-xs font-medium text-slate-600 mb-1.5">
              Alte skilluri sau experiență de nișă (opțional)
            </label>
            <input
              id="custom-skills"
              type="text"
              value={draft.customSkills}
              onChange={(e) => setDraft({ ...draft, customSkills: e.target.value })}
              placeholder="Ex: experiență în contabilitate, logistică, integrări ERP, Python, vânzări B2B medical"
              className="w-full px-3.5 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
            />
          </div>
        </div>

        {/* Resources Grid */}
        <div className="pt-6 border-t border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-5">
          <div>
            <label htmlFor="budget-select" className="block text-xs font-semibold text-slate-700 mb-2">
              Buget disponibil pentru MVP
            </label>
            <select
              id="budget-select"
              value={draft.availableBudget}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  availableBudget: e.target.value as FounderProfile['availableBudget'],
                })
              }
              className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none"
            >
              {(Object.entries(BUDGET_LABELS) as Array<[FounderProfile['availableBudget'], string]>).map(
                ([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                )
              )}
            </select>
          </div>

          <div>
            <label htmlFor="hours-select" className="block text-xs font-semibold text-slate-700 mb-2">
              Timp disponibil săptămânal
            </label>
            <select
              id="hours-select"
              value={draft.weeklyHours}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  weeklyHours: e.target.value as FounderProfile['weeklyHours'],
                })
              }
              className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none"
            >
              {(Object.entries(HOURS_LABELS) as Array<[FounderProfile['weeklyHours'], string]>).map(
                ([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                )
              )}
            </select>
          </div>

          <div>
            <label htmlFor="team-select" className="block text-xs font-semibold text-slate-700 mb-2">
              Structură echipă
            </label>
            <select
              id="team-select"
              value={draft.teamSetup}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  teamSetup: e.target.value as FounderProfile['teamSetup'],
                })
              }
              className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none"
            >
              {(Object.entries(TEAM_LABELS) as Array<[FounderProfile['teamSetup'], string]>).map(
                ([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                )
              )}
            </select>
          </div>
        </div>

        {/* Market & Maintenance Capacity */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label htmlFor="market-input" className="block text-xs font-semibold text-slate-700 mb-2">
              Piață principală preferată
            </label>
            <input
              id="market-input"
              type="text"
              value={draft.primaryMarket}
              onChange={(e) => setDraft({ ...draft, primaryMarket: e.target.value })}
              className="w-full px-3.5 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
            />
          </div>

          <div>
            <label htmlFor="maintenance-input" className="block text-xs font-semibold text-slate-700 mb-2">
              Resurse pe viitor (mentenanță)
            </label>
            <input
              id="maintenance-input"
              type="text"
              value={draft.maintenanceCapacity}
              onChange={(e) => setDraft({ ...draft, maintenanceCapacity: e.target.value })}
              className="w-full px-3.5 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
            />
          </div>
        </div>

        <div>
          <label htmlFor="profile-notes" className="block text-xs font-semibold text-slate-700 mb-2">
            Avantaje personale, rețea de contacte sau preferințe (opțional)
          </label>
          <textarea
            id="profile-notes"
            rows={3}
            value={draft.notes}
            onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
            placeholder="Ex: Cunosc mai mulți proprietari de clinici dentare și contabili; prefer proiecte care nu necesită suport telefonic 24/7."
            className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
          />
        </div>
      </div>

      <div className="px-6 lg:px-8 py-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          Resetează valorile implicite
        </button>

        <div className="flex items-center gap-3">
          {savedNotice && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              Profil salvat
            </span>
          )}
          <button
            type="submit"
            className="px-5 py-2 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1"
          >
            Salvează profilul
          </button>
        </div>
      </div>
    </form>
  );
};
