import "https://deno.land/x/xhr@0.1.0/mod.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

// Helper that calls OpenAI to generate marketing content from structured fields
async function generate_marketing_content(business_type: string, marketing_goal: string, language: string, key: string): Promise<string> {
  const prompt = `Generate a short, catchy social media post for a ${business_type} about ${marketing_goal}. Include 5 relevant hashtags. Respond in ${language}.`;
  const r = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${key}`,
    },
    body: JSON.stringify({
      model: "gpt-3.5-turbo",
      messages: [
        { role: "system", content: "You are a helpful assistant that writes concise, high-converting marketing copy." },
        { role: "user", content: prompt },
      ],
      max_tokens: 300,
      temperature: 0.7,
    }),
  });
  const raw = await r.text();
  let data: any = null;
  try { data = JSON.parse(raw); } catch {}
  if (!r.ok) {
    const msg = data?.error?.message || "OpenAI call failed";
    throw new Error(`${r.status}:${msg}`);
  }
  return data?.choices?.[0]?.message?.content ?? "";
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    if (req.method !== "POST") {
      return new Response(
        JSON.stringify({ error: "Method not allowed" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 405 },
      );
    }

    const contentType = req.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      return new Response(
        JSON.stringify({ error: "Content-Type must be application/json" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 415 },
      );
    }

    const body = await req.json().catch(() => ({}));
    const rawPrompt = typeof body?.prompt === "string" ? body.prompt.trim() : "";
    const business_type = (body?.business_type ?? body?.businessType ?? "").toString().trim();
    const marketing_goal = (body?.marketing_goal ?? body?.marketingGoal ?? "").toString().trim();
    const language = (body?.language ?? "English").toString().trim();

    const key = Deno.env.get("OPENAI_API_KEY");
    if (!key) {
      return new Response(
        JSON.stringify({ error: "Missing OPENAI_API_KEY", status: 500 }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 },
      );
    }

    // If structured fields provided, use helper
    if (business_type && marketing_goal) {
      try {
        const text = await generate_marketing_content(business_type, marketing_goal, language || "English", key);
        return new Response(
          JSON.stringify({ content: text, text }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 },
        );
      } catch (err) {
        const msg = String(err);
        const statusMatch = msg.match(/^([0-9]{3}):/);
        const status = statusMatch ? Number(statusMatch[1]) : 500;
        const friendly = status === 429
          ? "OpenAI quota exceeded. Update billing or use a different API key."
          : "API request failed";
        return new Response(
          JSON.stringify({ error: friendly, status }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 },
        );
      }
    }

    // Fallback to raw prompt
    if (!rawPrompt) {
      return new Response(
        JSON.stringify({ error: "Invalid request: provide prompt or business_type and marketing_goal", status: 400 }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 },
      );
    }

    const r = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: "gpt-3.5-turbo",
        messages: [
          { role: "system", content: "You are a helpful assistant that writes concise, high-converting marketing copy." },
          { role: "user", content: rawPrompt },
        ],
        max_tokens: 300,
        temperature: 0.7,
      }),
    });

    const raw = await r.text();
    let data: any = null;
    try { data = JSON.parse(raw); } catch {}

    if (!r.ok) {
      const msg = data?.error?.message || "OpenAI call failed";
      const friendly = r.status === 429
        ? "OpenAI quota exceeded. Update billing or use a different API key."
        : msg;
      console.error("OpenAI error:", r.status, msg);
      return new Response(
        JSON.stringify({ error: friendly, status: r.status }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 },
      );
    }

    const text = data?.choices?.[0]?.message?.content ?? "";
    return new Response(
      JSON.stringify({ content: text, text }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 },
    );
  } catch (e: any) {
    console.error("ai-generate error:", e);
    const message = typeof e?.message === "string" ? e.message : String(e);
    return new Response(
      JSON.stringify({ error: message, status: 400 }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 },
    );
  }
});
