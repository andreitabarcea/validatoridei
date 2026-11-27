import { useEffect, useMemo, useState } from 'react';
import {
  Compass,
  ClipboardCheck,
  FolderKanban,
  UserCog,
  ListChecks,
  Menu,
  X,
} from 'lucide-react';
import { DEFAULT_FOUNDER_PROFILE } from './data/criteriaMeta';
import { STARTER_EXAMPLES } from './data/starterExamples';
import type { BusinessIdeaDossier, FounderProfile } from './types';
import {
  getCriteriaStats,
  loadFounderProfile,
  loadSavedIdeas,
  persistFounderProfile,
  persistSavedIdeas,
} from './utils/dossierHelpers';
import { DiscoveryView } from './components/DiscoveryView';
import { EvaluateView } from './components/EvaluateView';
import { PortfolioView } from './components/PortfolioView';
import { ProfileView } from './components/ProfileView';
import { TemplateView } from './components/TemplateView';

type ActiveTab = 'discover' | 'evaluate' | 'portfolio' | 'template' | 'profile';

const NAV_ITEMS: Array<{
  id: ActiveTab;
  label: string;
  icon: typeof Compass;
}> = [
  { id: 'discover', label: 'Descoperă idei', icon: Compass },
  { id: 'evaluate', label: 'Evaluează o idee', icon: ClipboardCheck },
  { id: 'portfolio', label: 'Portofoliu salvat', icon: FolderKanban },
  { id: 'template', label: 'Șablon (12 criterii)', icon: ListChecks },
  { id: 'profile', label: 'Profilul tău', icon: UserCog },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('discover');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [profile, setProfile] = useState<FounderProfile>(() =>
    loadFounderProfile(DEFAULT_FOUNDER_PROFILE)
  );
  const [savedIdeas, setSavedIdeas] = useState<BusinessIdeaDossier[]>(() =>
    loadSavedIdeas(STARTER_EXAMPLES)
  );
  const [generatedIdeas, setGeneratedIdeas] = useState<BusinessIdeaDossier[]>(() =>
    STARTER_EXAMPLES
  );
  const [selectedGeneratedId, setSelectedGeneratedId] = useState<string | null>(
    STARTER_EXAMPLES[0]?.id || null
  );
  const [evaluatedIdea, setEvaluatedIdea] = useState<BusinessIdeaDossier | null>(null);
  const [activePortfolioIdeaId, setActivePortfolioIdeaId] = useState<string | null>(null);

  useEffect(() => {
    persistSavedIdeas(savedIdeas);
  }, [savedIdeas]);

  useEffect(() => {
    persistFounderProfile(profile);
  }, [profile]);

  const savedIds = useMemo(() => new Set(savedIdeas.map((item) => item.id)), [savedIdeas]);

  const handleToggleSave = (dossier: BusinessIdeaDossier) => {
    setSavedIdeas((prev) => {
      const exists = prev.some((i) => i.id === dossier.id);
      if (exists) {
        if (activePortfolioIdeaId === dossier.id) {
          setActivePortfolioIdeaId(null);
        }
        return prev.filter((i) => i.id !== dossier.id);
      }
      return [dossier, ...prev];
    });
  };

  const handleRemoveSavedIdea = (id: string) => {
    setSavedIdeas((prev) => prev.filter((i) => i.id !== id));
    if (activePortfolioIdeaId === id) {
      setActivePortfolioIdeaId(null);
    }
  };

  const handleUpdateDossier = (updated: BusinessIdeaDossier) => {
    setSavedIdeas((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
    setGeneratedIdeas((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
    setEvaluatedIdea((prev) => (prev && prev.id === updated.id ? updated : prev));
  };

  const handleGeneratedIdeas = (ideas: BusinessIdeaDossier[]) => {
    setGeneratedIdeas(ideas);
    setSelectedGeneratedId(ideas[0]?.id || null);
  };

  const handleNavigate = (tab: ActiveTab) => {
    setActiveTab(tab);
    if (tab !== 'portfolio') {
      setActivePortfolioIdeaId(null);
    }
    setMobileMenuOpen(false);
  };

  const handleOpenSavedFromSidebar = (id: string) => {
    setActivePortfolioIdeaId(id);
    setActiveTab('portfolio');
    setMobileMenuOpen(false);
  };

  const breadcrumbTrail = useMemo(() => {
    const activeLabel = NAV_ITEMS.find((n) => n.id === activeTab)?.label || '';
    if (activeTab === 'portfolio' && activePortfolioIdeaId) {
      const found = savedIdeas.find((i) => i.id === activePortfolioIdeaId);
      return found ? ['Portofoliu salvat', found.title] : ['Portofoliu salvat'];
    }
    return [activeLabel];
  }, [activeTab, activePortfolioIdeaId, savedIdeas]);

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200">
      {/* Brand Mark */}
      <div className="h-16 px-6 flex items-center justify-between border-b border-slate-200 shrink-0">
        <button
          type="button"
          onClick={() => handleNavigate('discover')}
          className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
        >
          Validor
        </button>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 text-slate-500 hover:text-slate-900 rounded-md"
          aria-label="Închide meniul"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      {/* Primary Workspace Navigation */}
      <nav className="p-3 space-y-1 border-b border-slate-200" aria-label="Navigare principală">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavigate(item.id)}
              className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                active
                  ? 'bg-slate-100 text-slate-950'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                <Icon
                  className={`w-4 h-4 shrink-0 ${active ? 'text-blue-700' : 'text-slate-400'}`}
                  aria-hidden="true"
                />
                <span className="truncate">{item.label}</span>
              </span>
              {item.id === 'portfolio' && (
                <span className="font-mono tabular-nums text-xs text-slate-400 shrink-0">
                  {savedIdeas.length}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Saved Ideas Quick Jump List */}
      <div className="flex-1 overflow-y-auto p-3">
        <div className="px-3 py-2 text-xs font-medium text-slate-400">
          Dosare salvate recent
        </div>
        {savedIdeas.length === 0 ? (
          <p className="px-3 py-2 text-xs text-slate-400 leading-relaxed">
            Ideile salvate vor apărea aici pentru acces rapid.
          </p>
        ) : (
          <div className="space-y-0.5">
            {savedIdeas.slice(0, 8).map((idea) => {
              const stats = getCriteriaStats(idea);
              const isCurrent = activeTab === 'portfolio' && activePortfolioIdeaId === idea.id;
              return (
                <button
                  key={idea.id}
                  type="button"
                  onClick={() => handleOpenSavedFromSidebar(idea.id)}
                  className={`w-full text-left px-3 py-2 rounded-lg transition-colors flex items-center justify-between gap-2 ${
                    isCurrent
                      ? 'bg-blue-50 text-blue-900'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <span className="text-xs font-medium truncate">{idea.title}</span>
                  <span className="font-mono tabular-nums text-[11px] text-slate-400 shrink-0">
                    {stats.favorable}/12
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Quiet Footer */}
      <div className="p-4 border-t border-slate-200 text-xs text-slate-400 shrink-0">
        Șablon validare · 12 criterii
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[264px] shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10">{sidebarContent}</div>
        </div>
      )}

      {/* Right Workspace Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract: Breadcrumb on Left, Single Primary Action on Right */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-6 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-lg"
              aria-label="Deschide meniul"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>

            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 text-sm text-slate-500 min-w-0"
            >
              <span className="font-semibold text-slate-900 whitespace-nowrap shrink-0 lg:hidden">
                Validor
              </span>
              <span className="text-slate-300 lg:hidden" aria-hidden="true">
                /
              </span>
              {breadcrumbTrail.map((crumb, idx) => {
                const isLast = idx === breadcrumbTrail.length - 1;
                return (
                  <span key={`${crumb}_${idx}`} className="flex items-center gap-2 min-w-0">
                    {idx > 0 && (
                      <span className="text-slate-300 shrink-0" aria-hidden="true">
                        /
                      </span>
                    )}
                    <span
                      className={`truncate ${
                        isLast ? 'font-medium text-slate-900' : 'text-slate-500'
                      }`}
                    >
                      {crumb}
                    </span>
                  </span>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {activeTab === 'evaluate' ? (
              <button
                type="button"
                onClick={() => handleNavigate('discover')}
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
              >
                Descoperă idei
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleNavigate('evaluate')}
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
              >
                Evaluează ideea ta
              </button>
            )}
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 w-full max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          {activeTab === 'discover' && (
            <DiscoveryView
              profile={profile}
              generatedIdeas={generatedIdeas}
              selectedId={selectedGeneratedId}
              savedIds={savedIds}
              onGeneratedIdeas={handleGeneratedIdeas}
              onSelectIdea={setSelectedGeneratedId}
              onToggleSave={handleToggleSave}
              onUpdateDossier={handleUpdateDossier}
              onOpenProfile={() => handleNavigate('profile')}
            />
          )}

          {activeTab === 'evaluate' && (
            <EvaluateView
              profile={profile}
              evaluatedIdea={evaluatedIdea}
              savedIds={savedIds}
              onEvaluatedIdea={setEvaluatedIdea}
              onToggleSave={handleToggleSave}
              onUpdateDossier={handleUpdateDossier}
              onOpenProfile={() => handleNavigate('profile')}
            />
          )}

          {activeTab === 'portfolio' && (
            <PortfolioView
              savedIdeas={savedIdeas}
              profile={profile}
              activeIdeaId={activePortfolioIdeaId}
              onSelectIdea={setActivePortfolioIdeaId}
              onRemoveIdea={handleRemoveSavedIdea}
              onToggleSave={handleToggleSave}
              onUpdateDossier={handleUpdateDossier}
              onGoToDiscover={() => handleNavigate('discover')}
            />
          )}

          {activeTab === 'template' && (
            <TemplateView
              onGoToDiscover={() => handleNavigate('discover')}
              onGoToEvaluate={() => handleNavigate('evaluate')}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileView profile={profile} onSaveProfile={setProfile} />
          )}
        </main>
      </div>
    </div>
  );
}
