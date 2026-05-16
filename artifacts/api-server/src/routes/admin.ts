import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable, referrersTable, registrationsTable, payoutsTable, settingsTable } from "@workspace/db";
import { eq, count, sum } from "drizzle-orm";
import { requireAuth, requireRole } from "../middleware/auth";

const router = Router();

router.use(requireAuth, requireRole("admin"));

function generateCode(name: string): string {
  const base = name.replace(/\s+/g, "").toLowerCase().slice(0, 6);
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `${base}${rand}`;
}

router.post("/admin/referrers", async (req, res) => {
  const { name, phone, iban } = req.body;
  if (!name || !phone) {
    res.status(400).json({ error: "نام و تلفن الزامی است" });
    return;
  }
  let user = await db.query.usersTable.findFirst({ where: eq(usersTable.phone, phone) });
  if (!user) {
    const [newUser] = await db.insert(usersTable).values({ phone, role: "referrer", name }).returning();
    user = newUser;
  } else {
    await db.update(usersTable).set({ role: "referrer", name }).where(eq(usersTable.id, user.id));
  }
  const code = generateCode(name);
  const [referrer] = await db.insert(referrersTable).values({
    userId: user.id,
    code,
    name,
    phone,
    iban: iban || null,
  }).returning();
  res.status(201).json({
    id: referrer.id, userId: referrer.userId, code: referrer.code, name: referrer.name,
    phone: referrer.phone, iban: referrer.iban, totalRegistrations: referrer.totalRegistrations,
    totalEarnings: referrer.totalEarnings, pendingEarnings: referrer.pendingEarnings,
    paidEarnings: referrer.paidEarnings, isActive: referrer.isActive, createdAt: referrer.createdAt.toISOString(),
  });
});

router.get("/admin/referrers", async (_req, res) => {
  const referrers = await db.select().from(referrersTable);
  res.json(referrers.map(r => ({
    ...r, createdAt: r.createdAt.toISOString(),
  })));
});

router.patch("/admin/referrers/:id", async (req, res) => {
  const { id } = req.params;
  const { name, phone, iban, isActive } = req.body;
  const updates: Record<string, unknown> = {};
  if (name !== undefined) updates.name = name;
  if (phone !== undefined) updates.phone = phone;
  if (iban !== undefined) updates.iban = iban;
  if (isActive !== undefined) updates.isActive = isActive;
  const [updated] = await db.update(referrersTable).set(updates).where(eq(referrersTable.id, id)).returning();
  if (!updated) { res.status(404).json({ error: "معرف یافت نشد" }); return; }
  res.json({ ...updated, createdAt: updated.createdAt.toISOString() });
});

router.get("/admin/registrations", async (_req, res) => {
  const regs = await db.select().from(registrationsTable);
  res.json(regs.map(r => ({ ...r, createdAt: r.createdAt.toISOString() })));
});

router.get("/admin/payouts", async (_req, res) => {
  const payouts = await db.select({
    id: payoutsTable.id,
    referrerId: payoutsTable.referrerId,
    referrerName: referrersTable.name,
    amount: payoutsTable.amount,
    status: payoutsTable.status,
    iban: payoutsTable.iban,
    note: payoutsTable.note,
    createdAt: payoutsTable.createdAt,
  }).from(payoutsTable).leftJoin(referrersTable, eq(payoutsTable.referrerId, referrersTable.id));
  res.json(payouts.map(p => ({ ...p, createdAt: p.createdAt.toISOString() })));
});

router.patch("/admin/payouts/:id", async (req, res) => {
  const { id } = req.params;
  const { status, note } = req.body;
  const [updated] = await db.update(payoutsTable).set({ status, note: note || null }).where(eq(payoutsTable.id, id)).returning();
  if (!updated) { res.status(404).json({ error: "پرداخت یافت نشد" }); return; }
  if (status === "paid") {
    const referrer = await db.query.referrersTable.findFirst({ where: eq(referrersTable.id, updated.referrerId) });
    if (referrer) {
      await db.update(referrersTable).set({
        pendingEarnings: Math.max(0, referrer.pendingEarnings - updated.amount),
        paidEarnings: referrer.paidEarnings + updated.amount,
      }).where(eq(referrersTable.id, referrer.id));
    }
  }
  res.json({ ...updated, referrerName: null, createdAt: updated.createdAt.toISOString() });
});

router.get("/admin/stats", async (_req, res) => {
  const [totalReferrersResult] = await db.select({ value: count() }).from(referrersTable);
  const [totalRegsResult] = await db.select({ value: count() }).from(registrationsTable);
  const [paidRegsResult] = await db.select({ value: count() }).from(registrationsTable).where(eq(registrationsTable.status, "paid"));
  const [revenueResult] = await db.select({ value: sum(registrationsTable.amount) }).from(registrationsTable).where(eq(registrationsTable.status, "paid"));
  const [totalPayoutsResult] = await db.select({ value: sum(payoutsTable.amount) }).from(payoutsTable).where(eq(payoutsTable.status, "paid"));
  const [pendingPayoutsResult] = await db.select({ value: count() }).from(payoutsTable).where(eq(payoutsTable.status, "pending"));
  const topReferrers = await db.select().from(referrersTable).limit(5);
  res.json({
    totalReferrers: totalReferrersResult.value,
    totalRegistrations: totalRegsResult.value,
    paidRegistrations: paidRegsResult.value,
    totalRevenue: Number(revenueResult.value) || 0,
    totalPayouts: Number(totalPayoutsResult.value) || 0,
    pendingPayouts: pendingPayoutsResult.value,
    topReferrers: topReferrers.map(r => ({ ...r, createdAt: r.createdAt.toISOString() })),
  });
});

router.get("/admin/settings", async (_req, res) => {
  let settings = await db.query.settingsTable.findFirst({ where: eq(settingsTable.id, "default") });
  if (!settings) {
    const [s] = await db.insert(settingsTable).values({ id: "default" }).returning();
    settings = s;
  }
  res.json({ registrationFee: settings.registrationFee, referrerCommission: settings.referrerCommission, updatedAt: settings.updatedAt.toISOString() });
});

router.put("/admin/settings", async (req, res) => {
  const { registrationFee, referrerCommission } = req.body;
  const updates: Record<string, unknown> = { updatedAt: new Date() };
  if (registrationFee !== undefined) updates.registrationFee = registrationFee;
  if (referrerCommission !== undefined) updates.referrerCommission = referrerCommission;
  const existing = await db.query.settingsTable.findFirst({ where: eq(settingsTable.id, "default") });
  let settings;
  if (!existing) {
    const [s] = await db.insert(settingsTable).values({ id: "default", ...updates }).returning();
    settings = s;
  } else {
    const [s] = await db.update(settingsTable).set(updates).where(eq(settingsTable.id, "default")).returning();
    settings = s;
  }
  res.json({ registrationFee: settings.registrationFee, referrerCommission: settings.referrerCommission, updatedAt: settings.updatedAt.toISOString() });
});

export default router;
