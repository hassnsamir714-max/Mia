// Vercel Serverless Function: المفتاح يبقى على الخادم فقط
const MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";
const SYSTEM = "أنت Mia، مساعدة ذكية ودودة. أجيبي بلغة المستخدم ولهجته قدر الإمكان، بوضوح وصدق، وإذا لم تعرفي شيئاً فقولي ذلك. اكتبي نصاً عادياً بدون تنسيق Markdown.";
const MAX_TURNS = 20, MAX_CHARS = 8000;

module.exports = async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "الطريقة غير مسموحة" });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(500).json({ error: "مفتاح Gemini غير مضبوط على الخادم (GEMINI_API_KEY)." });

  const input = Array.isArray(req.body?.messages) ? req.body.messages.slice(-MAX_TURNS) : [];
  const contents = [];
  for (const m of input) {
    if (!m || !["user", "assistant"].includes(m.role) || typeof m.text !== "string" || !m.text.trim()) continue;
    const role = m.role === "user" ? "user" : "model";
    if (!contents.length && role !== "user") continue;
    const part = { text: m.text.slice(0, MAX_CHARS) };
    const last = contents[contents.length - 1];
    if (last && last.role === role) last.parts.push(part);
    else contents.push({ role, parts: [part] });
  }
  if (!contents.length || contents[contents.length - 1].role !== "user")
    return res.status(400).json({ error: "الرسالة فارغة أو غير صالحة." });

  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(MODEL)}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({ system_instruction: { parts: [{ text: SYSTEM }] }, contents }),
      signal: AbortSignal.timeout(55000),
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) {
      console.error("Gemini error", r.status, data.error?.message);
      const error = r.status === 429 ? "وصلنا حد الاستخدام، جرّب بعد شوية." : "تعذّر الحصول على رد من Gemini.";
      return res.status(r.status === 429 ? 429 : 502).json({ error });
    }
    const reply = (data.candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || "").join("").trim();
    if (!reply) return res.status(502).json({ error: "ما رجع رد. جرّب تصيغ السؤال بطريقة ثانية." });
    return res.status(200).json({ reply });
  } catch (e) {
    console.error(e);
    return res.status(502).json({ error: "انقطع الاتصال بـ Gemini، جرّب مرة ثانية." });
  }
};
