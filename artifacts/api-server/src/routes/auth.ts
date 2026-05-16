import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable, otpTable } from "@workspace/db";
import { eq, and, gt } from "drizzle-orm";
import { requireAuth, signToken } from "../middleware/auth";

const router = Router();

function generateOtp(): string {
  return Math.floor(10000 + Math.random() * 90000).toString();
}

router.post("/auth/send-otp", async (req, res) => {
  const { phone } = req.body;
  if (!phone) {
    res.status(400).json({ error: "شماره تلفن الزامی است" });
    return;
  }
  const code = generateOtp();
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
  await db.insert(otpTable).values({ phone, code, expiresAt });
  req.log.info({ phone, code }, "OTP generated");
  res.json({ message: `کد تایید: ${code}` });
});

router.post("/auth/verify-otp", async (req, res) => {
  const { phone, code } = req.body;
  if (!phone || !code) {
    res.status(400).json({ error: "شماره و کد الزامی است" });
    return;
  }
  const now = new Date();
  const otpRecord = await db.query.otpTable.findFirst({
    where: and(
      eq(otpTable.phone, phone),
      eq(otpTable.code, code),
      eq(otpTable.used, false),
      gt(otpTable.expiresAt, now),
    ),
  });
  if (!otpRecord) {
    res.status(400).json({ error: "کد نامعتبر یا منقضی شده است" });
    return;
  }
  await db.update(otpTable).set({ used: true }).where(eq(otpTable.id, otpRecord.id));
  let user = await db.query.usersTable.findFirst({ where: eq(usersTable.phone, phone) });
  if (!user) {
    const [newUser] = await db.insert(usersTable).values({ phone }).returning();
    user = newUser;
  }
  const token = signToken({ userId: user.id, phone: user.phone, role: user.role });
  res.json({
    token,
    user: { id: user.id, phone: user.phone, role: user.role, name: user.name, createdAt: user.createdAt.toISOString() },
  });
});

router.get("/auth/me", requireAuth, async (req, res) => {
  const user = await db.query.usersTable.findFirst({ where: eq(usersTable.id, req.user!.userId) });
  if (!user) {
    res.status(404).json({ error: "کاربر یافت نشد" });
    return;
  }
  res.json({ id: user.id, phone: user.phone, role: user.role, name: user.name, createdAt: user.createdAt.toISOString() });
});

export default router;
