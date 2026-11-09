import { createAdminClient } from '@/lib/supabase/admin';

export type AiUsageSurface = 'website_chatbot' | 'whatsapp_chatbot' | 'admin_agent' | 'client_agent';

type GroqUsage = {
  prompt_tokens?: unknown;
  completion_tokens?: unknown;
  total_tokens?: unknown;
};

function safeCount(value: unknown): number | null {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? value : null;
}

function headerCount(headers: Headers, name: string): number | null {
  const value = headers.get(name);
  if (value === null || !/^\d+$/.test(value)) return null;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

export async function recordAiUsage({
  surface, model, usage, headers,
}: {
  surface: AiUsageSurface;
  model: string;
  usage: GroqUsage | null | undefined;
  headers: Headers;
}) {
  const inputTokens = safeCount(usage?.prompt_tokens);
  const outputTokens = safeCount(usage?.completion_tokens);
  const reportedTotal = safeCount(usage?.total_tokens);
  const totalTokens = reportedTotal ?? (inputTokens !== null && outputTokens !== null ? inputTokens + outputTokens : null);

  try {
    const { error } = await createAdminClient().from('ai_usage_events').insert({
      surface,
      model,
      input_tokens: inputTokens,
      output_tokens: outputTokens,
      total_tokens: totalTokens,
      limit_requests: headerCount(headers, 'x-ratelimit-limit-requests'),
      remaining_requests: headerCount(headers, 'x-ratelimit-remaining-requests'),
      limit_tokens: headerCount(headers, 'x-ratelimit-limit-tokens'),
      remaining_tokens: headerCount(headers, 'x-ratelimit-remaining-tokens'),
      reset_requests: headers.get('x-ratelimit-reset-requests'),
      reset_tokens: headers.get('x-ratelimit-reset-tokens'),
    });
    if (error) console.error('[AI usage] Could not store usage event:', error.code);
  } catch (error) {
    console.error('[AI usage] Could not store usage event:', error instanceof Error ? error.message : 'unknown error');
  }
}
