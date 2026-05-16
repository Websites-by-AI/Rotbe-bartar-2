import { Router } from "express";
import { db } from "@workspace/db";
import { contentTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth } from "../middleware/auth";

const router = Router();

router.use(requireAuth);

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

const contentTypePrompts: Record<string, string> = {
  blog: "یک مقاله وبلاگ حرفه‌ای و کامل به زبان فارسی بنویس.",
  video_script: "یک اسکریپت ویدیو جذاب و حرفه‌ای به زبان فارسی بنویس.",
  notebook: "یک نوت‌بوک آموزشی ساختارمند و جامع به زبان فارسی بنویس.",
  social_post: "چند پست شبکه‌های اجتماعی جذاب و تاثیرگذار به زبان فارسی بنویس.",
  resume_summary: "یک خلاصه رزومه حرفه‌ای و قوی به زبان فارسی بنویس.",
};

async function generateWithAI(type: string, topic: string, keywords?: string, tone?: string, length?: string): Promise<string> {
  if (!OPENAI_API_KEY) {
    return `محتوای نمونه برای موضوع: ${topic}\n\nاین یک محتوای نمونه است. برای استفاده از هوش مصنوعی، کلید OPENAI_API_KEY را تنظیم کنید.\n\nنوع محتوا: ${type}\nموضوع: ${topic}${keywords ? `\nکلمات کلیدی: ${keywords}` : ""}${tone ? `\nلحن: ${tone}` : ""}`;
  }

  const systemPrompt = contentTypePrompts[type] || "محتوای مناسب به زبان فارسی بنویس.";
  const lengthGuide = length === "short" ? "کوتاه (۲۰۰-۳۰۰ کلمه)" : length === "long" ? "بلند (۱۰۰۰-۱۵۰۰ کلمه)" : "متوسط (۵۰۰-۸۰۰ کلمه)";

  const userPrompt = `موضوع: ${topic}
${keywords ? `کلمات کلیدی: ${keywords}` : ""}
${tone ? `لحن: ${tone}` : ""}
طول: ${lengthGuide}

${systemPrompt}`;

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "تو یک نویسنده حرفه‌ای فارسی هستی که محتوای با کیفیت تولید می‌کند." },
        { role: "user", content: userPrompt },
      ],
      max_tokens: 2000,
    }),
  });

  if (!response.ok) {
    throw new Error(`OpenAI API error: ${response.status}`);
  }

  const data = await response.json() as { choices: { message: { content: string } }[] };
  return data.choices[0]?.message?.content || "";
}

router.post("/studio/generate", async (req, res) => {
  const { type, topic, keywords, tone, length } = req.body;
  if (!type || !topic) {
    res.status(400).json({ error: "نوع و موضوع الزامی است" });
    return;
  }

  const prompt = `نوع: ${type}, موضوع: ${topic}`;
  const content = await generateWithAI(type, topic, keywords, tone, length);

  const [item] = await db.insert(contentTable).values({
    type,
    topic,
    content,
    prompt,
    userId: req.user!.userId,
  }).returning();

  res.json({
    id: item.id, type: item.type, topic: item.topic, content: item.content,
    prompt: item.prompt, userId: item.userId,
    createdAt: item.createdAt.toISOString(), updatedAt: item.updatedAt.toISOString(),
  });
});

router.post("/studio/prompt", async (req, res) => {
  const { type, topic } = req.body;
  if (!type || !topic) {
    res.status(400).json({ error: "نوع و موضوع الزامی است" });
    return;
  }
  const base = contentTypePrompts[type] || "محتوا تولید کن.";
  const prompt = `${base}\n\nموضوع: ${topic}\n\nلطفاً محتوای کامل و حرفه‌ای بنویس.`;
  res.json({ prompt });
});

router.get("/studio/list", async (req, res) => {
  const items = await db.select().from(contentTable).where(eq(contentTable.userId, req.user!.userId));
  res.json(items.map(i => ({
    id: i.id, type: i.type, topic: i.topic, content: i.content,
    prompt: i.prompt, userId: i.userId,
    createdAt: i.createdAt.toISOString(), updatedAt: i.updatedAt.toISOString(),
  })));
});

router.get("/studio/:id", async (req, res) => {
  const { id } = req.params;
  const item = await db.query.contentTable.findFirst({
    where: and(eq(contentTable.id, id), eq(contentTable.userId, req.user!.userId)),
  });
  if (!item) { res.status(404).json({ error: "محتوا یافت نشد" }); return; }
  res.json({
    id: item.id, type: item.type, topic: item.topic, content: item.content,
    prompt: item.prompt, userId: item.userId,
    createdAt: item.createdAt.toISOString(), updatedAt: item.updatedAt.toISOString(),
  });
});

router.put("/studio/:id", async (req, res) => {
  const { id } = req.params;
  const { content, topic } = req.body;
  const updates: Record<string, unknown> = { updatedAt: new Date() };
  if (content !== undefined) updates.content = content;
  if (topic !== undefined) updates.topic = topic;
  const [updated] = await db.update(contentTable)
    .set(updates)
    .where(and(eq(contentTable.id, id), eq(contentTable.userId, req.user!.userId)))
    .returning();
  if (!updated) { res.status(404).json({ error: "محتوا یافت نشد" }); return; }
  res.json({
    id: updated.id, type: updated.type, topic: updated.topic, content: updated.content,
    prompt: updated.prompt, userId: updated.userId,
    createdAt: updated.createdAt.toISOString(), updatedAt: updated.updatedAt.toISOString(),
  });
});

router.delete("/studio/:id", async (req, res) => {
  const { id } = req.params;
  const [deleted] = await db.delete(contentTable)
    .where(and(eq(contentTable.id, id), eq(contentTable.userId, req.user!.userId)))
    .returning();
  if (!deleted) { res.status(404).json({ error: "محتوا یافت نشد" }); return; }
  res.json({ message: "محتوا حذف شد" });
});

export default router;
