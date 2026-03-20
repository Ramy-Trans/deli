import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable, addressesTable, notificationsTable } from "@workspace/db/schema";
import { eq, desc } from "drizzle-orm";
import { getUserIdFromToken } from "../lib/auth.js";

const router = Router();

router.get("/me", async (req, res) => {
  try {
    const userId = getUserIdFromToken(req);
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const [user] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.id, userId))
      .limit(1);

    if (!user) return res.status(404).json({ error: "User not found" });

    const { passwordHash, fcmToken, ...safe } = user;
    res.json(safe);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to fetch user" });
  }
});

router.get("/addresses", async (req, res) => {
  try {
    const userId = getUserIdFromToken(req);
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const addresses = await db
      .select()
      .from(addressesTable)
      .where(eq(addressesTable.userId, userId))
      .orderBy(desc(addressesTable.isDefault));

    res.json(addresses);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to fetch addresses" });
  }
});

router.post("/addresses", async (req, res) => {
  try {
    const userId = getUserIdFromToken(req);
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const { label, address, area, city, latitude, longitude, landmark, floorApartment, isDefault } = req.body;

    if (isDefault) {
      await db
        .update(addressesTable)
        .set({ isDefault: false })
        .where(eq(addressesTable.userId, userId));
    }

    const [newAddress] = await db
      .insert(addressesTable)
      .values({ userId, label, address, area, city, latitude, longitude, landmark, floorApartment, isDefault: isDefault ?? false })
      .returning();

    res.json(newAddress);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to add address" });
  }
});

export default router;
