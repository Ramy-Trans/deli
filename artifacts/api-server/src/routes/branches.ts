import { Router } from "express";
import { db } from "@workspace/db";
import { branchesTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const branches = await db
      .select()
      .from(branchesTable)
      .where(eq(branchesTable.isActive, true));

    res.json(branches);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to fetch branches" });
  }
});

export default router;
