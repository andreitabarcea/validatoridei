import type {
  BusinessIdeaDossier,
  ChatMessage,
  EvaluateIdeaRequest,
  FounderProfile,
  GenerateIdeasRequest,
  LiveCompetitorResearch,
} from '../types';

async function parseJsonOrThrow<T>(response: Response): Promise<T> {
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      (payload && typeof payload === 'object' && 'error' in payload && typeof payload.error === 'string'
        ? payload.error
        : null) || `Eroare server (${response.status}). Te rog încearcă din nou.`;
    throw new Error(message);
  }
  return payload as T;
}

export async function generateIdeas(req: GenerateIdeasRequest): Promise<BusinessIdeaDossier[]> {
  const res = await fetch('/api/ideas/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req),
  });
  const data = await parseJsonOrThrow<{ ideas: BusinessIdeaDossier[] }>(res);
  return data.ideas || [];
}

export async function evaluateOwnIdea(req: EvaluateIdeaRequest): Promise<BusinessIdeaDossier> {
  const res = await fetch('/api/ideas/evaluate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req),
  });
  const data = await parseJsonOrThrow<{ idea: BusinessIdeaDossier }>(res);
  return data.idea;
}

export async function researchCompetitorsLive(idea: BusinessIdeaDossier): Promise<LiveCompetitorResearch> {
  const res = await fetch('/api/ideas/research-competitors', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: idea.title,
      tagline: idea.tagline,
      category: idea.category,
      marketLabel: idea.marketLabel,
    }),
  });
  const data = await parseJsonOrThrow<{ research: LiveCompetitorResearch }>(res);
  return data.research;
}

export async function sendIdeaChatMessage(params: {
  idea: BusinessIdeaDossier;
  profile: FounderProfile;
  messages: ChatMessage[];
  userMessage: string;
}): Promise<string> {
  const res = await fetch('/api/ideas/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = await parseJsonOrThrow<{ reply: string }>(res);
  return data.reply;
}
