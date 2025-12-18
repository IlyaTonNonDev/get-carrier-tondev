import express from "express";
import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const app = express();
app.use(express.json());

const applicationSchema = z.object({
  role: z.string().min(1),
  fullName: z.string().min(2),
  email: z.string().email(),
  telegram: z.string().min(2),
  location: z.string().min(2),
  experience: z.string().min(5),
  portfolio: z.string().min(2),
  motivation: z.string().min(5),
});

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.post("/apply", async (req, res) => {
  const parsed = applicationSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      message: "Invalid application data",
      issues: parsed.error.flatten().fieldErrors,
    });
  }

  const { role, fullName, email, telegram, location, experience, portfolio, motivation } =
    parsed.data;

  const { TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID } = process.env;
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    return res.status(500).json({ message: "Telegram bot credentials are not configured" });
  }

  const text = [
    "\ud83d\udce8 New job application",
    `Role: ${role}`,
    `Name: ${fullName}`,
    `Email: ${email}`,
    `Telegram: ${telegram}`,
    `Location: ${location}`,
    `Portfolio: ${portfolio}`,
    "",
    "Experience:",
    experience,
    "",
    "Motivation:",
    motivation,
  ].join("\n");

  try {
    const tgResponse = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: TELEGRAM_CHAT_ID, text }),
    });

    if (!tgResponse.ok) {
      const data = await tgResponse.json().catch(() => ({}));
      return res.status(502).json({ message: "Failed to deliver application to Telegram", details: data });
    }

    return res.status(201).json({ message: "Application sent to bot" });
  } catch (error) {
    console.error("Telegram send error", error);
    return res.status(500).json({ message: "Internal error" });
  }
});

const port = process.env.PORT || 8080;
app.listen(port, () => {
  console.log(`Job bot listening on port ${port}`);
});
