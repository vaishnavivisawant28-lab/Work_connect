import { Router, type IRouter } from "express";
import { db, otpsTable, verifiedPhonesTable } from "@workspace/db";
import { and, desc, eq, gt } from "drizzle-orm";
import { SendOtpBody, VerifyOtpBody } from "@workspace/api-zod";

const router: IRouter = Router();

const OTP_TTL_SECONDS = 10 * 60;
const IS_DEV = process.env.NODE_ENV !== "production";

function normalizePhone(p: string): string {
  return p.replace(/\D/g, "").slice(-15);
}

function generateCode(): string {
  // 6-digit zero-padded code
  return Math.floor(Math.random() * 1_000_000).toString().padStart(6, "0");
}

router.post("/otp/send", async (req, res) => {
  const parsed = SendOtpBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid phone number" });
    return;
  }
  const phone = normalizePhone(parsed.data.phone);
  if (phone.length < 10) {
    res.status(400).json({ error: "Phone number must have at least 10 digits" });
    return;
  }

  // Invalidate any previous unused codes for this phone.
  await db
    .update(otpsTable)
    .set({ used: true })
    .where(and(eq(otpsTable.phone, phone), eq(otpsTable.used, false)));

  const code = generateCode();
  const expiresAt = new Date(Date.now() + OTP_TTL_SECONDS * 1000);
  await db.insert(otpsTable).values({ phone, code, expiresAt });

  // In production, this is where we'd hand the code to an SMS gateway
  // (e.g. Twilio / MSG91). On the free tier without a provider we return the
  // code in the response so the verification flow can be completed end-to-end.
  console.log(`[OTP] phone=${phone} code=${code} (expires in ${OTP_TTL_SECONDS}s)`);

  res.json({
    sent: true,
    expires_in_seconds: OTP_TTL_SECONDS,
    ...(IS_DEV ? { dev_code: code } : {}),
  });
});

router.post("/otp/verify", async (req, res) => {
  const parsed = VerifyOtpBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ verified: false, error: "Invalid input" });
    return;
  }
  const phone = normalizePhone(parsed.data.phone);
  const code = parsed.data.code.replace(/\D/g, "");

  const [latest] = await db
    .select()
    .from(otpsTable)
    .where(
      and(
        eq(otpsTable.phone, phone),
        eq(otpsTable.used, false),
        gt(otpsTable.expiresAt, new Date()),
      ),
    )
    .orderBy(desc(otpsTable.createdAt))
    .limit(1);

  if (!latest) {
    res.status(400).json({ verified: false, error: "No active code — please request a new one" });
    return;
  }

  if (latest.code !== code) {
    res.status(400).json({ verified: false, error: "Wrong code — please try again" });
    return;
  }

  await db.update(otpsTable).set({ used: true }).where(eq(otpsTable.id, latest.id));

  // Upsert into verified_phones.
  await db
    .insert(verifiedPhonesTable)
    .values({ phone })
    .onConflictDoUpdate({
      target: verifiedPhonesTable.phone,
      set: { verifiedAt: new Date() },
    });

  res.json({ verified: true });
});

export default router;
