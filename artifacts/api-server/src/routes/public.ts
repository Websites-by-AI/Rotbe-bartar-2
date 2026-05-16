import { Router } from "express";
import { db } from "@workspace/db";
import { settingsTable, referrersTable, registrationsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/public/settings", async (_req, res) => {
  let settings = await db.query.settingsTable.findFirst({ where: eq(settingsTable.id, "default") });
  if (!settings) {
    const [newSettings] = await db.insert(settingsTable).values({ id: "default" }).returning();
    settings = newSettings;
  }
  res.json({
    registrationFee: settings.registrationFee,
    referrerCommission: settings.referrerCommission,
    updatedAt: settings.updatedAt.toISOString(),
  });
});

router.get("/public/referrer/:code", async (req, res) => {
  const { code } = req.params;
  const referrer = await db.query.referrersTable.findFirst({ where: eq(referrersTable.code, code) });
  if (!referrer || !referrer.isActive) {
    res.status(404).json({ error: "معرف یافت نشد" });
    return;
  }
  res.json({
    id: referrer.id,
    name: referrer.name,
    code: referrer.code,
    totalRegistrations: referrer.totalRegistrations,
  });
});

router.post("/public/register", async (req, res) => {
  const { name, phone, email, referralCode } = req.body;
  if (!name || !phone || !referralCode) {
    res.status(400).json({ error: "نام، تلفن و کد معرف الزامی است" });
    return;
  }
  let referrer = null;
  if (referralCode) {
    referrer = await db.query.referrersTable.findFirst({ where: eq(referrersTable.code, referralCode) });
    if (!referrer) {
      res.status(400).json({ error: "کد معرف نامعتبر است" });
      return;
    }
  }
  let settings = await db.query.settingsTable.findFirst({ where: eq(settingsTable.id, "default") });
  if (!settings) {
    const [s] = await db.insert(settingsTable).values({ id: "default" }).returning();
    settings = s;
  }
  const [registration] = await db.insert(registrationsTable).values({
    name,
    phone,
    email: email || null,
    referralCode: referralCode || null,
    referrerId: referrer?.id || null,
    amount: settings.registrationFee,
  }).returning();
  res.status(201).json({
    id: registration.id,
    name: registration.name,
    phone: registration.phone,
    email: registration.email,
    status: registration.status,
    referralCode: registration.referralCode,
    referrerId: registration.referrerId,
    amount: registration.amount,
    createdAt: registration.createdAt.toISOString(),
  });
});

router.post("/public/pay/:regId", async (req, res) => {
  const { regId } = req.params;
  const registration = await db.query.registrationsTable.findFirst({ where: eq(registrationsTable.id, regId) });
  if (!registration) {
    res.status(404).json({ error: "ثبت‌نام یافت نشد" });
    return;
  }
  if (registration.status === "paid") {
    res.json({ success: true, registrationId: registration.id, message: "قبلاً پرداخت شده است" });
    return;
  }
  await db.update(registrationsTable).set({ status: "paid" }).where(eq(registrationsTable.id, regId));
  if (registration.referrerId) {
    let settings = await db.query.settingsTable.findFirst({ where: eq(settingsTable.id, "default") });
    if (!settings) {
      const [s] = await db.insert(settingsTable).values({ id: "default" }).returning();
      settings = s;
    }
    const commission = settings.referrerCommission;
    const referrer = await db.query.referrersTable.findFirst({ where: eq(referrersTable.id, registration.referrerId) });
    if (referrer) {
      await db.update(referrersTable).set({
        totalRegistrations: referrer.totalRegistrations + 1,
        totalEarnings: referrer.totalEarnings + commission,
        pendingEarnings: referrer.pendingEarnings + commission,
      }).where(eq(referrersTable.id, referrer.id));
    }
  }
  res.json({ success: true, registrationId: regId, message: null });
});

export default router;
