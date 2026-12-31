// teapot-autoswitch-v1: Groq -> OpenRouter fallback brains for Teapot.
// Used by the callAi / callAiCompletion wrappers when the primary
// provider (Gemini) errors, e.g. 429 quota or 503 busy. Keys come from
// Supabase edge secrets; models are overridable via GROQ_MODEL /
// OPENROUTER_MODEL secrets. Never log keys.
export interface TeapotFallback {
  provider: string;
  apiUrl: string;
  apiKey: string;
  model: string;
}

export function teapotFallbacks(primaryUrl: string): TeapotFallback[] {
  const out: TeapotFallback[] = [];
  const groqKey = Deno.env.get('GROQ_API_KEY');
  if (groqKey && !primaryUrl.includes('api.groq.com')) {
    out.push({
      provider: 'groq',
      apiUrl: 'https://api.groq.com/openai/v1/chat/completions',
      apiKey: groqKey,
      model: Deno.env.get('GROQ_MODEL') || 'llama-3.3-70b-versatile',
    });
  }
  const orKey = Deno.env.get('OPENROUTER_API_KEY');
  if (orKey && !primaryUrl.includes('openrouter.ai')) {
    out.push({
      provider: 'openrouter',
      apiUrl: 'https://openrouter.ai/api/v1/chat/completions',
      apiKey: orKey,
      model: Deno.env.get('OPENROUTER_MODEL') ||
        'meta-llama/llama-3.3-70b-instruct:free',
    });
  }
  return out;
}
