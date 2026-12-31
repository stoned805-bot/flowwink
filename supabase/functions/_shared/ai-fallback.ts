// teapot-autoswitch-v2: Groq -> OpenRouter fallback brains for Teapot.
// Several models per provider are tried in order, so one deprecated
// model (Groq llama-3.3-70b-versatile died 2026-08-16) cannot kill
// the chain. The validated model secret goes first. Never log keys.
export interface TeapotFallback {
  provider: string;
  apiUrl: string;
  apiKey: string;
  model: string;
}

function teapotModels(envName: string, defaults: string[]): string[] {
  const first = Deno.env.get(envName);
  const all = first ? [first, ...defaults] : defaults;
  return [...new Set(all)];
}

export function teapotFallbacks(primaryUrl: string): TeapotFallback[] {
  const out: TeapotFallback[] = [];
  const groqKey = Deno.env.get('GROQ_API_KEY');
  if (groqKey && !primaryUrl.includes('api.groq.com')) {
    for (const model of teapotModels('GROQ_MODEL', [
      'openai/gpt-oss-120b', 'openai/gpt-oss-20b', 'qwen/qwen3.8-27b',
    ])) {
      out.push({
        provider: 'groq',
        apiUrl: 'https://api.groq.com/openai/v1/chat/completions',
        apiKey: groqKey,
        model,
      });
    }
  }
  const orKey = Deno.env.get('OPENROUTER_API_KEY');
  if (orKey && !primaryUrl.includes('openrouter.ai')) {
    for (const model of teapotModels('OPENROUTER_MODEL', [
      'google/gemma-4-31b-it:free',
      'meta-llama/llama-3.3-70b-instruct:free',
      'openrouter/free',
    ])) {
      out.push({
        provider: 'openrouter',
        apiUrl: 'https://openrouter.ai/api/v1/chat/completions',
        apiKey: orKey,
        model,
      });
    }
  }
  return out;
}
