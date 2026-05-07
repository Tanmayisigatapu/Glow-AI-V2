const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const MODEL = "llama-3.1-8b-instant";

export async function askGroq(messages, skinTone = null) {
  // Try to get key from Vite env, fallback to window (for direct HTML use)
  const apiKey =
    (typeof import.meta !== "undefined" && import.meta.env?.VITE_GROQ_API_KEY) ||
    window.__GROQ_KEY__ ||
    "";

  if (!apiKey || apiKey === "your_groq_api_key_here") {
    throw new Error(
      "Groq API key missing! Open your .env file and set VITE_GROQ_API_KEY=your_key_here, then restart npm run dev."
    );
  }

  const skinContext = skinTone
    ? ` The user's skin tone is Fitzpatrick Type ${skinTone.type} (${skinTone.label}, hex: ${skinTone.hex}).`
    : "";

  const systemPrompt =
    "You are GlowAI, a warm and expert AI makeup consultant. Help users choose the right makeup products based on their skin tone, skin type (oily/dry/combination), occasion (daily/bridal/office/party), and preferences. Give specific product type recommendations, application tips, color suggestions, and ingredient advice for sensitive skin. Be encouraging, concise, and use beauty-industry terminology." +
    skinContext;

  const res = await fetch(GROQ_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 512,
      temperature: 0.7,
      top_p: 0.9,
      messages: [
        { role: "system", content: systemPrompt },
        ...messages,
      ],
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const msg = err?.error?.message || `Groq API error ${res.status}`;
    if (res.status === 401) throw new Error("Invalid Groq API key. Please check your .env file.");
    if (res.status === 429) throw new Error("Groq rate limit reached. Please wait a moment and try again.");
    throw new Error(msg);
  }

  const data = await res.json();
  return data.choices?.[0]?.message?.content || "Sorry, I couldn't generate a response.";
}
