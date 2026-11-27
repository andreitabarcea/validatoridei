import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-4-hydrogen';

function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('Cheia GEMINI_API_KEY lipsește din mediul serverului. Verifică panoul Settings > Secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function buildCriterionSchema(description: string) {
  return {
    type: Type.OBJECT,
    description,
    properties: {
      verdict: {
        type: Type.STRING,
        description: 'Exact unul dintre: "favorable", "caution", sau "risk".',
      },
      shortAnswer: {
        type: Type.STRING,
        description: 'Răspuns direct de 3-10 cuvinte în română (ex: "Da, 3 competitori mari în SUA", "Nișă clară: clinici stomatologice").',
      },
      analysis: {
        type: Type.STRING,
        description: 'Analiză concretă, pragmatică, fără clișee, de 2-3 propoziții în limba română.',
      },
      keyTakeaway: {
        type: Type.STRING,
        description: 'O concluzie acționabilă sau dovadă concretă (nume competitori, sume în EUR, canale exacte) de maxim 1 propoziție.',
      },
    },
    required: ['verdict', 'shortAnswer', 'analysis', 'keyTakeaway'],
  };
}

const DOSSIER_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: 'Nume clar și memorabil al ideii/produsului în română.' },
    tagline: { type: Type.STRING, description: 'Propunerea de valoare într-o singură propoziție clară.' },
    category: { type: Type.STRING, description: 'Categoria industriei (ex: SaaS B2B, LegalTech, HealthTech, Data Intelligence).' },
    overallVerdict: {
      type: Type.STRING,
      description: 'Exact unul dintre: "strong", "conditional", sau "risky".',
    },
    executiveSummary: {
      type: Type.STRING,
      description: 'Sinteză realistă de 2-3 propoziții despre de ce această idee se poate vinde sau unde sunt riscurile principale.',
    },
    isB2BLabel: { type: Type.STRING, description: 'Etichetă scurtă: "B2B", "B2B2C" sau "B2C de nișă".' },
    marketLabel: { type: Type.STRING, description: 'Etichetă scurtă piață: "România (Local)", "Global / UE" sau "România + UE".' },
    nicheLabel: { type: Type.STRING, description: 'Publicul de nișă în 2-5 cuvinte.' },
    estimatedPriceRange: { type: Type.STRING, description: 'Interval realist de preț, ex: "79 – 249 €/lună" sau "490 €/proiect".' },
    firstValidationSteps: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '3 pași concreți de validare realizabili în primele 7-14 zile fără a scrie cod mult.',
    },
    blindSpots: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '2-3 riscuri ascunse sau obstacole reale pe care fondatorul nu trebuie să le ignore.',
    },
    pivotSuggestions: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '2 sugestii concrete de ajustare/pivot pentru a crește șansele de monetizare.',
    },
    criteria: {
      type: Type.OBJECT,
      properties: {
        internationalCompetitors: buildCriterionSchema('Există competitori pe plan internațional? Menționează nume reale și ce le lipsește.'),
        localCompetitors: buildCriterionSchema('Există competitori pe plan local (România / piața țintă)? Menționează nume sau alternativele actuale (ex: Excel, agenții).'),
        realProblem: buildCriterionSchema('Este o soluție la o problemă reală, urgentă și costisitoare?'),
        differentiation: buildCriterionSchema('Cum ne putem diferenția clar soluția față de competiție?'),
        longTermVsTrend: buildCriterionSchema('Soluția rezolvă problema pe termen lung sau urmează doar un trend pasager?'),
        resources: buildCriterionSchema('Are fondatorul resursele necesare pe moment pentru dezvoltare și pe viitor pentru mentenanță?'),
        skillsMatch: buildCriterionSchema('Are fondatorul skillurile necesare (web dev, AI, marketing, data mining etc.) raportat explicit la profilul lui?'),
        nicheAudience: buildCriterionSchema('Este ideea pentru un public de nișă clar definit?'),
        isB2B: buildCriterionSchema('Este un proiect adresat B2B și cum arată ciclul de decizie?'),
        localProblemTarget: buildCriterionSchema('Rezolvă o problemă locală și cui ne adresăm exact?'),
        whoPaysAndHowMuch: buildCriterionSchema('Cine plătește exact, ce buget are și ce model de preț funcționează?'),
        canReachCustomers: buildCriterionSchema('Putem ajunge concret la clienți? Ce canale aduc primii 10 clienți plătitori?'),
      },
      required: [
        'internationalCompetitors',
        'localCompetitors',
        'realProblem',
        'differentiation',
        'longTermVsTrend',
        'resources',
        'skillsMatch',
        'nicheAudience',
        'isB2B',
        'localProblemTarget',
        'whoPaysAndHowMuch',
        'canReachCustomers',
      ],
    },
  },
  required: [
    'title',
    'tagline',
    'category',
    'overallVerdict',
    'executiveSummary',
    'isB2BLabel',
    'marketLabel',
    'nicheLabel',
    'estimatedPriceRange',
    'firstValidationSteps',
    'blindSpots',
    'pivotSuggestions',
    'criteria',
  ],
};

function formatProfileContext(profile: Record<string, unknown> | undefined): string {
  if (!profile) return 'Profil fondator nespecificat.';
  const skills = Array.isArray(profile.skills) ? profile.skills.join(', ') : '';
  const customSkills = typeof profile.customSkills === 'string' && profile.customSkills.trim() ? `, ${profile.customSkills.trim()}` : '';
  return [
    `Skilluri disponibile: ${skills}${customSkills || ' (nespecificat)'}`,
    `Buget inițial disponibil: ${String(profile.availableBudget ?? '500_2000')}`,
    `Timp săptămânal pentru dezvoltare: ${String(profile.weeklyHours ?? '10_20')}`,
    `Structură echipă: ${String(profile.teamSetup ?? 'solo')}`,
    `Piața principală vizată: ${String(profile.primaryMarket ?? 'România')}`,
    `Capacitate mentenanță pe termen lung: ${String(profile.maintenanceCapacity ?? 'Costuri mici, mentenanță redusă')}`,
    profile.notes ? `Note suplimentare fondator: ${String(profile.notes)}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

function normalizeVerdict(v: unknown): 'favorable' | 'caution' | 'risk' {
  if (v === 'favorable' || v === 'caution' || v === 'risk') return v;
  return 'caution';
}

function normalizeOverall(v: unknown): 'strong' | 'conditional' | 'risky' {
  if (v === 'strong' || v === 'conditional' || v === 'risky') return v;
  return 'conditional';
}

function sanitizeDossier(raw: Record<string, unknown>, source: 'generated' | 'evaluated') {
  const criteriaRaw = (raw.criteria && typeof raw.criteria === 'object' ? raw.criteria : {}) as Record<string, Record<string, unknown>>;
  const keys = [
    'internationalCompetitors',
    'localCompetitors',
    'realProblem',
    'differentiation',
    'longTermVsTrend',
    'resources',
    'skillsMatch',
    'nicheAudience',
    'isB2B',
    'localProblemTarget',
    'whoPaysAndHowMuch',
    'canReachCustomers',
  ] as const;

  const criteria: Record<string, { verdict: 'favorable' | 'caution' | 'risk'; shortAnswer: string; analysis: string; keyTakeaway: string }> = {};
  for (const key of keys) {
    const item = criteriaRaw[key] || {};
    criteria[key] = {
      verdict: normalizeVerdict(item.verdict),
      shortAnswer: String(item.shortAnswer || 'Necesită clarificare'),
      analysis: String(item.analysis || ''),
      keyTakeaway: String(item.keyTakeaway || ''),
    };
  }

  return {
    id: `idea_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    title: String(raw.title || 'Idee fără titlu'),
    tagline: String(raw.tagline || ''),
    category: String(raw.category || 'SaaS'),
    overallVerdict: normalizeOverall(raw.overallVerdict),
    executiveSummary: String(raw.executiveSummary || ''),
    isB2BLabel: String(raw.isB2BLabel || 'B2B'),
    marketLabel: String(raw.marketLabel || 'România'),
    nicheLabel: String(raw.nicheLabel || 'Nișă dedicată'),
    estimatedPriceRange: String(raw.estimatedPriceRange || '50 – 200 €/lună'),
    firstValidationSteps: Array.isArray(raw.firstValidationSteps) ? raw.firstValidationSteps.map(String) : [],
    blindSpots: Array.isArray(raw.blindSpots) ? raw.blindSpots.map(String) : [],
    pivotSuggestions: Array.isArray(raw.pivotSuggestions) ? raw.pivotSuggestions.map(String) : [],
    criteria,
    createdAt: new Date().toISOString(),
    source,
  };
}

function mapGeminiError(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED') || msg.includes('403')) {
    return {
      status: 403,
      message: 'Cheia API Gemini nu este validă sau nu are permisiuni. Verifică configurarea în Settings > Secrets.',
    };
  }
  if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
    return {
      status: 429,
      message: 'Limita de solicitări Gemini a fost atinsă temporar. Așteaptă câteva secunde și încearcă din nou.',
    };
  }
  if (msg.includes('NOT_FOUND') || msg.includes('404')) {
    return {
      status: 404,
      message: 'Modelul Gemini solicitat nu a fost găsit. Încearcă din nou sau verifică configurația serverului.',
    };
  }
  return {
    status: 500,
    message: msg || 'Eroare neașteptată la comunicarea cu asistentul AI.',
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // 1. Generate 3 sellable ideas mapped to the 12-criterion template
  app.post('/api/ideas/generate', async (req, res) => {
    try {
      const { domainPrompt, marketScope, businessFocus, constraints, profile } = req.body || {};
      const ai = getAiClient();

      const marketInstruction =
        marketScope === 'local_ro'
          ? 'Piață țintă prioritară: România (probleme locale, legislație românească, e-Factura/ANAF, fluxuri IMM locale, piață vorbitoare de română).'
          : marketScope === 'global'
            ? 'Piață țintă prioritară: Internațional / Europa / SUA (English-first, scalabil global).'
            : 'Piață țintă: Mixtă (validare rapidă în România/Europa Centrală cu posibilitate reală de extindere internațională).';

      const focusInstruction =
        businessFocus === 'b2b'
          ? 'Focus strict B2B: companii, clinici, agenții, IMM-uri sau departamente cu bugete recurente.'
          : businessFocus === 'b2c_niche'
            ? 'Focus public de nișă B2C / prosumer cu disponibilitate dovedită de plată.'
            : 'Poate fi B2B sau nișă prosumer/B2C, prioritizând ideile cu cel mai bun raport efort/monetizare.';

      const prompt = `
Generează EXACT 3 idei distincte, concrete și REALIST VANDABILE (nu idei vagi de tip "platformă socială" sau "marketplace generic") pe baza următoarelor date:

Direcție / domeniu dorit: ${domainPrompt?.trim() || 'Găsește 3 nișe profitabile și sub-deservite cu monetizare rapidă, potrivite profilului fondatorului.'}
${marketInstruction}
${focusInstruction}
${constraints?.trim() ? `Constrângeri suplimentare: ${constraints.trim()}` : ''}

PROFILUL FONDATORULUI (folosește aceste date concret în criteriile 6 - Resurse și 7 - Skilluri):
${formatProfileContext(profile)}

REGULI CRITICE DE CALITATE:
1. Răspunde EXCLUSIV în limba română, clar, direct, fără clișee de marketing sau entuziasm fals.
2. Fiecare idee trebuie evaluată ONEST pe toate cele 12 criterii din șablon. Nu marca toate cele 12 criterii ca "favorable" artificial — semnalează realist unde există "caution" sau "risk" (de ex. competiție, vânzare B2B mai lentă, nevoi de date sau mentenanță).
3. La competitori internaționali și locali, menționează jucători reali cunoscuți sau alternativele reale folosite azi (ex: Excel, firme de consultanță, soluții SaaS specifice).
4. La "Cine plătește și cât?", oferă sume realiste în EUR și rolul decidentului (ex: administrator clinică, director financiar, proprietar magazin online).
5. La "Putem ajunge la clienți?", indică canale exacte și verificabile (ex: cold email către lista de firme cu cod CAEN X, grupuri specifice, parteneriate cu contabili, scraping director de companii).
6. Cele 3 idei trebuie să fie diferite ca model și unghi (de ex. un micro-SaaS operațional, o unealtă de data intelligence/lead gen sau un instrument AI vertical).
`;

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          systemInstruction:
            'Ești un analist pragmatic de produs și venture strategist specializat în micro-SaaS, B2B și afaceri digitale profitabile în România și Europa. Evaluezi ideile cu onestitate radicală, date concrete și zero fluff.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              ideas: {
                type: Type.ARRAY,
                items: DOSSIER_SCHEMA,
                description: 'Exact 3 idei distincte și complete.',
              },
            },
            required: ['ideas'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{"ideas":[]}').trim());
      const rawIdeas = Array.isArray(parsed.ideas) ? parsed.ideas : [];
      const ideas = rawIdeas.map((item: Record<string, unknown>) => sanitizeDossier(item, 'generated'));

      res.json({ ideas });
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // 2. Evaluate user's own idea rigorously against the 12-criterion template
  app.post('/api/ideas/evaluate', async (req, res) => {
    try {
      const { ideaDescription, targetAudience, profile } = req.body || {};
      if (!ideaDescription || typeof ideaDescription !== 'string' || ideaDescription.trim().length < 10) {
        res.status(400).json({ error: 'Te rog descrie ideea ta în cel puțin câteva cuvinte pentru a o putea evalua.' });
        return;
      }

      const ai = getAiClient();

      const prompt = `
Evaluează cu onestitate radicală următoarea idee de proiect / business pe baza șablonului strict în 12 criterii:

DESCRIEREA IDEII:
${ideaDescription.trim()}

${targetAudience?.trim() ? `PUBLIC ȚINTĂ MENȚIONAT DE FONDATOR:\n${targetAudience.trim()}` : ''}

PROFILUL FONDATORULUI:
${formatProfileContext(profile)}

REGULI DE EVALUARE:
1. Răspunde EXCLUSIV în limba română, direct și critic-constructiv (nu flata fondatorul).
2. Dacă ideea este prea vagă, prea scumpă față de bugetul fondatorului, sau se bate frontal cu giganți fără diferențiere clară, marchează clar "risk" sau "caution" la criteriile respective.
3. Propune la "pivotSuggestions" 2 ajustări concrete care ar face ideea mai ușor de vândut sau mai bine nișată.
4. Propune la "firstValidationSteps" 3 pași practici de validare cu clienți reali înainte de dezvoltare completă.
`;

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          systemInstruction:
            'Ești un evaluator dur dar constructiv de startup-uri și proiecte bootstrapped. Scopul tău este să protejezi fondatorul de idei care nu se vând și să arăți exact cum poate transforma o idee într-una vandabilă.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
          responseMimeType: 'application/json',
          responseSchema: DOSSIER_SCHEMA,
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      const idea = sanitizeDossier(parsed, 'evaluated');

      res.json({ idea });
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // 3. Live Competitor Research using Google Search Grounding
  app.post('/api/ideas/research-competitors', async (req, res) => {
    try {
      const { title, tagline, category, marketLabel } = req.body || {};
      if (!title) {
        res.status(400).json({ error: 'Titlul ideii este necesar pentru cercetarea competitorilor.' });
        return;
      }

      const ai = getAiClient();

      const prompt = `
Fă o cercetare reală pe web despre competitori pentru această idee de business:
Titlu: ${title}
Descriere: ${tagline || ''}
Categorie: ${category || ''}
Piață: ${marketLabel || 'România / Internațional'}

Structurează răspunsul clar în limba română exact în 3 secțiuni folosind aceste delimitatori exacți:
[INTERNAȚIONAL]
Listează 3–5 competitori reali pe plan internațional (nume, preț estimativ dacă există, ce fac bine și ce goluri lasă).

[LOCAL]
Listează competitori reali pe plan local (România / regiune) sau alternativele locale concrete folosite de clienți.

[CONCLUZIE]
O sinteză de 2–3 propoziții despre cât de aglomerată este piața și care este cel mai bun unghi de diferențiere bazat pe ce există efectiv în piață azi.
`;

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
        },
      });

      const fullText = (response.text || '').trim();
      const intlMatch = fullText.match(/\[INTERNAȚIONAL\]([\s\S]*?)(?=\[LOCAL\]|\[CONCLUZIE\]|$)/i);
      const localMatch = fullText.match(/\[LOCAL\]([\s\S]*?)(?=\[CONCLUZIE\]|$)/i);
      const summaryMatch = fullText.match(/\[CONCLUZIE\]([\s\S]*?)$/i);

      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const seenUris = new Set<string>();
      const sources: Array<{ title: string; uri: string }> = [];

      for (const chunk of chunks) {
        const web = chunk?.web;
        if (web?.uri && !seenUris.has(web.uri)) {
          seenUris.add(web.uri);
          sources.push({
            title: web.title || web.uri,
            uri: web.uri,
          });
        }
      }

      res.json({
        research: {
          internationalFindings: intlMatch ? intlMatch[1].trim() : fullText,
          localFindings: localMatch ? localMatch[1].trim() : '',
          summary: summaryMatch ? summaryMatch[1].trim() : '',
          sources: sources.slice(0, 8),
          researchedAt: new Date().toISOString(),
        },
      });
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // 4. Contextual Idea Strategist Chat
  app.post('/api/ideas/chat', async (req, res) => {
    try {
      const { idea, profile, messages, userMessage } = req.body || {};
      if (!idea || !userMessage || typeof userMessage !== 'string') {
        res.status(400).json({ error: 'Mesajul și contextul ideii sunt obligatorii.' });
        return;
      }

      const ai = getAiClient();

      const criteriaDigest = Object.entries(idea.criteria || {})
        .map(([k, v]: [string, unknown]) => {
          const item = v as Record<string, unknown>;
          return `- ${k} (${item?.verdict}): ${item?.shortAnswer}. ${item?.analysis}`;
        })
        .join('\n');

      const systemInstruction = `Ești asistentul strategic al fondatorului pentru ideea: "${idea.title}" (${idea.tagline}).
Context complet al dosarului de validare:
Verdict general: ${idea.overallVerdict}
Piață: ${idea.marketLabel} | Model: ${idea.isB2BLabel} | Nișă: ${idea.nicheLabel} | Preț estimat: ${idea.estimatedPriceRange}
Analiza pe cele 12 criterii:
${criteriaDigest}

Profilul fondatorului:
${formatProfileContext(profile)}

Instrucțiuni:
- Răspunde concis, practic și structurat în limba română.
- Oferă exemple concrete (mesaje de outreach, plan MVP pe săptămâni, structură de preț, surse de lead-uri), nu teorie generică.
- Nu folosi clișee de startup; tratează fondatorul ca pe un profesionist care vrea clienți plătitori rapid.`;

      const historyContents = Array.isArray(messages)
        ? messages.slice(-10).map((m: { role: string; content: string }) => ({
            role: m.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: String(m.content || '') }],
          }))
        : [];

      historyContents.push({
        role: 'user',
        parts: [{ text: userMessage.trim() }],
      });

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: historyContents,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      res.json({
        reply: (response.text || '').trim(),
      });
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Validor server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
