const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type,Authorization"
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...corsHeaders }
  });
}

const stopWords = new Set([
  "avec","dans","pour","vous","nous","votre","vos","des","les","une","est","que",
  "qui","sur","aux","par","pas","plus","comme","mais","donc","être","avoir"
]);

function keywords(text) {
  const words = (text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .match(/[a-z0-9]{4,}/g) || []);
  const counts = new Map();
  for (const w of words) {
    if (!stopWords.has(w)) counts.set(w, (counts.get(w) || 0) + 1);
  }
  return [...counts.entries()].sort((a,b) => b[1]-a[1]).slice(0, 8).map(x => x[0]);
}

function makeHashtags(topic, audience) {
  const base = keywords(topic).slice(0, 4).map(w => "#" + w);
  const region = audience === "International"
    ? ["#Africa", "#GlobalCommunity"]
    : audience === "Afrique francophone"
      ? ["#Afrique", "#AfriqueFrancophone"]
      : ["#CotedIvoire", "#Abidjan"];
  return [...new Set([...base, ...region, "#EKPS"])].slice(0, 7);
}

function analyze(input) {
  const topic = String(input.topic || "").trim();
  const audience = String(input.audience || "Côte d'Ivoire");
  const tone = String(input.tone || "Clair et captivant");
  if (topic.length < 8) throw new Error("Décris ton sujet en au moins 8 caractères.");
  const terms = keywords(topic);
  const hookTemplates = [
    `Et si tu découvrais une autre façon de voir : ${topic}`,
    `Voici ce qu'il faut savoir sur : ${topic}`,
    `Une question mérite qu'on s'y intéresse : ${topic}`
  ];
  const hook = hookTemplates[0];
  const draft = `${hook}\n\n${topic}\n\nQu'en penses-tu ? Partage ton expérience en commentaire.`;
  const hashtags = makeHashtags(topic, audience);
  const score = Math.min(95, 45 + Math.min(terms.length * 5, 25) + (topic.includes("?") ? 5 : 0));
  return {
    hook,
    alternatives: hookTemplates,
    draft,
    keywords: terms,
    hashtags,
    audience,
    tone,
    score,
    note: "Score heuristique indicatif : il ne prédit pas la portée Facebook. Ajoute une expérience réelle, un exemple ou une information utile avant publication."
  };
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
    const url = new URL(request.url);

    if (url.pathname === "/api/health") return json({ ok: true, app: "EKPS VIRAL ENGINE AI", version: "0.1.0" });

    if (url.pathname === "/api/analyze" && request.method === "POST") {
      try {
        const input = await request.json();
        return json(analyze(input));
      } catch (e) {
        return json({ error: e.message || "Requête invalide" }, 400);
      }
    }

    if (url.pathname === "/api/posts" && request.method === "GET") {
      const { results } = await env.DB.prepare(
        "SELECT id, topic, audience, tone, draft, hashtags, score, created_at FROM posts ORDER BY created_at DESC LIMIT 50"
      ).all();
      return json(results || []);
    }

    if (url.pathname === "/api/posts" && request.method === "POST") {
      try {
        const p = await request.json();
        const id = crypto.randomUUID();
        const topic = String(p.topic || "").trim();
        const draft = String(p.draft || "").trim();
        if (!topic || !draft) return json({ error: "Sujet et texte obligatoires." }, 400);
        await env.DB.prepare(
          "INSERT INTO posts (id, topic, audience, tone, draft, hashtags, score) VALUES (?, ?, ?, ?, ?, ?, ?)"
        ).bind(id, topic, String(p.audience || ""), String(p.tone || ""), draft,
          JSON.stringify(p.hashtags || []), Number(p.score || 0)).run();
        return json({ ok: true, id });
      } catch (e) {
        return json({ error: "Impossible d'enregistrer : " + e.message }, 500);
      }
    }

    if (url.pathname.startsWith("/api/")) return json({ error: "Route introuvable" }, 404);
    return env.ASSETS.fetch(request);
  }
};
