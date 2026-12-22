// Server-only mail integration. Never put provider secrets in VITE_* variables.
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }
  const { name, email, message, website } = req.body || {};
  if (website || typeof name !== "string" || typeof email !== "string" || typeof message !== "string" ||
      !name.trim() || name.length > 100 || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !message.trim() || message.length > 3000) {
    return res.status(400).json({ error: "Please enter a valid name, email and message." });
  }
  const { RESEND_API_KEY, CONTACT_FROM_EMAIL, CONTACT_TO_EMAIL } = process.env;
  if (!RESEND_API_KEY || !CONTACT_FROM_EMAIL || !CONTACT_TO_EMAIL) {
    return res.status(503).json({ error: "Online messaging is not configured yet. Please email me directly." });
  }
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: CONTACT_FROM_EMAIL,
        to: [CONTACT_TO_EMAIL],
        reply_to: email,
        subject: "New message from Three.js portfolio",
        text: `Name: ${name}\nEmail: ${email}\n\n${message}\n\nThis message came from the Three.js portfolio.`,
      }),
      signal: AbortSignal.timeout(10000),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || !result.id) return res.status(502).json({ error: "Email service could not accept your message. Please try again later." });
    return res.status(200).json({ sent: true });
  } catch {
    return res.status(502).json({ error: "Email service is temporarily unavailable. Please try again later." });
  }
}
