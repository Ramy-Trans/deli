import { Router } from "express";
import { db } from "@workspace/db";
import { couponsTable } from "@workspace/db/schema";
import { eq, and, gt, isNull, or } from "drizzle-orm";

const router = Router();

router.post("/validate", async (req, res) => {
  try {
    const { code, orderAmount } = req.body;

    const [coupon] = await db
      .select()
      .from(couponsTable)
      .where(
        and(
          eq(couponsTable.code, code.toUpperCase()),
          eq(couponsTable.isActive, true),
          or(isNull(couponsTable.expiresAt), gt(couponsTable.expiresAt, new Date()))
        )
      )
      .limit(1);

    if (!coupon) {
      return res.json({ valid: false, message: "Invalid or expired coupon" });
    }

    if (coupon.minOrderAmount && Number(orderAmount) < Number(coupon.minOrderAmount)) {
      return res.json({
        valid: false,
        message: `Minimum order amount is EGP ${coupon.minOrderAmount}`,
      });
    }

    let discount = 0;
    if (coupon.discountType === "percentage") {
      discount = (Number(orderAmount) * Number(coupon.discountValue)) / 100;
      if (coupon.maxDiscount) {
        discount = Math.min(discount, Number(coupon.maxDiscount));
      }
    } else if (coupon.discountType === "fixed") {
      discount = Number(coupon.discountValue);
    } else if (coupon.discountType === "free_delivery") {
      discount = 20;
    }

    res.json({
      valid: true,
      discount,
      couponId: coupon.id,
      message: `Coupon applied! You save EGP ${discount.toFixed(2)}`,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Coupon validation failed" });
  }
});

export default router;
