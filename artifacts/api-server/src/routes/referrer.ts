import { Router } from "express";
import { db } from "@workspace/db";
import { referrersTable, registrationsTable, payoutsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, requireRole } from "../middleware/auth";

const router = Router();

router.use(requireAuth, requireRole("referrer", "admin"));

async function getReferrerByUserId(userId: string) {
  return db.query.referrersTable.findFirst({ where: eq(referrersTable.userId, userId) });
}

router.get("/referrer/me", async (req, res) => {
  const referrer = await getReferrerByUserId(req.user!.userId);
  if (!referrer) { res.status(404).json({ error: "معرف یافت نشد" }); return; }
  res.json({ ...referrer, createdAt: referrer.createdAt.toISOString() });
});

router.get("/referrer/registrations", async (req, res) => {
  const referrer = await getReferrerByUserId(req.user!.userId);
  if (!referrer) { res.status(404).json({ error: "معرف یافت نشد" }); return; }
  const regs = await db.select().from(registrationsTable).where(eq(registrationsTable.referrerId, referrer.id));
  res.json(regs.map(r => ({ ...r, createdAt: r.createdAt.toISOString() })));
});

router.post("/referrer/payout", async (req, res) => {
  const referrer = await getReferrerByUserId(req.user!.userId);
  if (!referrer) { res.status(404).json({ error: "معرف یافت نشد" }); return; }
  const { amount } = req.body;
  if (!amount || amount <= 0) { res.status(400).json({ error: "مبلغ نامعتبر است" }); return; }
  if (amount > referrer.pendingEarnings) { res.status(400).json({ error: "موجودی کافی نیست" }); return; }
  const [payout] = await db.insert(payoutsTable).values({
    referrerId: referrer.id,
    amount,
    iban: referrer.iban,
  }).returning();
  res.status(201).json({
    id: payout.id, referrerId: payout.referrerId, referrerName: referrer.name,
    amount: payout.amount, status: payout.status, iban: payout.iban, note: payout.note,
    createdAt: payout.createdAt.toISOString(),
  });
});

router.get("/referrer/payouts", async (req, res) => {
  const referrer = await getReferrerByUserId(req.user!.userId);
  if (!referrer) { res.status(404).json({ error: "معرف یافت نشد" }); return; }
  const payouts = await db.select().from(payoutsTable).where(eq(payoutsTable.referrerId, referrer.id));
  res.json(payouts.map(p => ({
    ...p, referrerName: referrer.name, createdAt: p.createdAt.toISOString(),
  })));
});

router.put("/referrer/iban", async (req, res) => {
  const { iban } = req.body;
  if (!iban) { res.status(400).json({ error: "شماره شبا الزامی است" }); return; }
  const referrer = await getReferrerByUserId(req.user!.userId);
  if (!referrer) { res.status(404).json({ error: "معرف یافت نشد" }); return; }
  const [updated] = await db.update(referrersTable).set({ iban }).where(eq(referrersTable.id, referrer.id)).returning();
  res.json({ ...updated, createdAt: updated.createdAt.toISOString() });
});

export default router;
