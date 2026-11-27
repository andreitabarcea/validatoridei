import React from 'react';
import { ArrowRight } from 'lucide-react';
import { CHAPTERS, CRITERIA_LIST } from '../data/criteriaMeta';

interface TemplateViewProps {
  onGoToDiscover: () => void;
  onGoToEvaluate: () => void;
}

export const TemplateView: React.FC<TemplateViewProps> = ({
  onGoToDiscover,
  onGoToEvaluate,
}) => {
  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="p-6 lg:p-8 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Șablonul de validare în 12 criterii
          </h1>
          <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
            Fiecare idee generată sau auditată de asistent trece obligatoriu prin toate cele 12 întrebări din șablonul tău. Nimic nu este omis, iar criteriile de resurse și skilluri se adaptează profilului tău.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onGoToDiscover}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap"
          >
            Generează idei pe șablon
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onGoToEvaluate}
            className="px-4 py-2 text-sm font-medium text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            Evaluează ideea ta
          </button>
        </div>
      </div>

      <div className="p-6 lg:p-8 space-y-8">
        {CHAPTERS.map((chapter) => {
          const items = CRITERIA_LIST.filter((c) => c.chapter === chapter.id);
          return (
            <section key={chapter.id}>
              <div className="pb-3 border-b border-slate-200 mb-3">
                <h2 className="text-base font-semibold text-slate-900">
                  <span className="font-mono text-slate-400 mr-2">{chapter.number}</span>
                  {chapter.title}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">{chapter.description}</p>
              </div>

              <div className="divide-y divide-slate-100">
                {items.map((item) => (
                  <div
                    key={item.key}
                    className="py-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-baseline"
                  >
                    <div className="md:col-span-1 font-mono tabular-nums text-xs font-medium text-slate-400">
                      {String(item.index).padStart(2, '0')}
                    </div>
                    <div className="md:col-span-5 text-sm font-semibold text-slate-900">
                      {item.question}
                    </div>
                    <div className="md:col-span-6 text-sm text-slate-600 leading-relaxed">
                      {item.subHint}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
