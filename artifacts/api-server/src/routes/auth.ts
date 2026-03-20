import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import { z } from "zod";
import crypto from "crypto";

const router = Router();

function generateToken(userId: number): string {
  return Buffer.from(
    JSON.stringify({ userId, ts: Date.now(), r: crypto.randomBytes(8).toString("hex") })
  ).toString("base64url");
}

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password + "seagull_salt").digest("hex");
}

router.post("/register", async (req, res) => {
  try {
    const schema = z.object({
      name: z.string().min(2),
      phone: z.string().min(10),
      email: z.string().email().optional(),
      password: z.string().min(6).optional(),
    });
    const body = schema.parse(req.body);

    const existing = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.phone, body.phone))
      .limit(1);

    if (existing.length > 0) {
      const user = existing[0];
      const token = generateToken(user.id);
      return res.json({ token, user: sanitizeUser(user) });
    }

    const referralCode = `SG${body.phone.slice(-6)}`;
    const [user] = await db
      .insert(usersTable)
      .values({
        name: body.name,
        phone: body.phone,
        email: body.email,
        passwordHash: body.password ? hashPassword(body.password) : null,
        referralCode,
        loyaltyPoints: 100,
      })
      .returning();

    const token = generateToken(user.id);
    res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Registration failed" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const schema = z.object({
      phone: z.string(),
      password: z.string().optional(),
    });
    const body = schema.parse(req.body);

    let users = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.phone, body.phone))
      .limit(1);

    if (users.length === 0) {
      const [newUser] = await db
        .insert(usersTable)
        .values({
          name: "Guest",
          phone: body.phone,
          referralCode: `SG${body.phone.slice(-6)}`,
          loyaltyPoints: 100,
        })
        .returning();
      users = [newUser];
    }

    const user = users[0];
    const token = generateToken(user.id);
    res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Login failed" });
  }
});

function sanitizeUser(user: typeof usersTable.$inferSelect) {
  const { passwordHash, fcmToken, ...safe } = user;
  return safe;
}

export default router;
