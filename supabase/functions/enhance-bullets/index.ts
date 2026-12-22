const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

const OPENAI_URL = 'https://api.openai.com/v1/chat/completions';

interface BulletItem {
  id: string;
  raw: string;
}

interface EnhanceRequest {
  role: 'experience' | 'project';
  items: BulletItem[];
  targetRole: string;
}

const SYSTEM_PROMPT = `You are an expert FAANG technical resume writer. You rewrite raw resume bullet points into concise, high-impact bullet points.

RULES (non-negotiable):
- Start each bullet with a strong past-tense action verb: Developed, Engineered, Implemented, Optimized, Automated, Designed, Deployed, Built, Architected, Scaled, Reduced, Improved, Increased, Led, Migrated, Integrated.
- Keep EVERY fact exactly as given. NEVER invent companies, projects, technologies, metrics, numbers, or achievements.
- If the input contains no measurable result, DO NOT add one. You may rephrase existing numbers, never create new ones.
- Target 12-24 words per bullet. One sentence. No filler words like "responsible for" or "helped with".
- Use concrete technical language and relevant keywords naturally drawn from the input.
- Each bullet must stand alone and avoid repeating other bullets.
- Return ONLY valid JSON, no markdown fences, matching the requested schema exactly.`;

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const body = (await req.json()) as EnhanceRequest;
    const { role, items, targetRole } = body;

    if (!Array.isArray(items) || items.length === 0) {
      return new Response(
        JSON.stringify({ error: 'Provide at least one text item to enhance.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    const apiKey = Deno.env.get('OPENAI_API_KEY');
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: 'AI enhancement is not configured. Add an OPENAI_API_KEY secret to enable it.' }),
        { status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    const userPrompt = `Target role: ${targetRole || 'Software Engineer'}
Context: these are ${role === 'experience' ? 'work experience responsibilities' : 'project descriptions and contributions'} from a real person's resume.
Rewrite each item below as one resume bullet. Do not merge or split items. Do not reorder them.

ITEMS:
${items.map((it, i) => `${i + 1}. ${it.raw}`).join('\n')}

Respond with JSON: {"bullets": ["...", "..."]} with exactly ${items.length} bullets in the same order.`;

    const response = await fetch(OPENAI_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.4,
        response_format: { type: 'json_object' },
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error('OpenAI error:', response.status, errText);
      return new Response(
        JSON.stringify({ error: 'The AI service returned an error. Please try again.' }),
        { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    const payload = await response.json();
    const content = payload?.choices?.[0]?.message?.content;
    if (typeof content !== 'string') {
      return new Response(
        JSON.stringify({ error: 'Unexpected AI response. Please try again.' }),
        { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    let bullets: unknown;
    try {
      const parsed = JSON.parse(content);
      bullets = parsed?.bullets;
    } catch {
      return new Response(
        JSON.stringify({ error: 'Could not parse the AI response. Please try again.' }),
        { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    if (!Array.isArray(bullets) || bullets.length !== items.length || bullets.some((b) => typeof b !== 'string')) {
      return new Response(
        JSON.stringify({ error: 'The AI returned an unexpected result. Please try again.' }),
        { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    return new Response(
      JSON.stringify({ bullets }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  } catch (_err) {
    return new Response(
      JSON.stringify({ error: 'Something went wrong. Please try again.' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  }
});
