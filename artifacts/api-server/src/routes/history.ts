import { Router, type IRouter } from "express";
import { db, scansTable } from "@workspace/db";
import { eq, desc, count, avg, sql } from "drizzle-orm";
import { authMiddleware, type AuthRequest } from "../lib/auth";
import { GetHistoryQueryParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/history", authMiddleware as any, async (req: AuthRequest, res): Promise<void> => {
  const parsed = GetHistoryQueryParams.safeParse(req.query);
  const limit = parsed.success ? (parsed.data.limit ?? 20) : 20;
  const offset = parsed.success ? (parsed.data.offset ?? 0) : 0;

  const [totalResult] = await db
    .select({ count: count() })
    .from(scansTable)
    .where(eq(scansTable.userId, req.userId!));

  const scans = await db
    .select()
    .from(scansTable)
    .where(eq(scansTable.userId, req.userId!))
    .orderBy(desc(scansTable.timestamp))
    .limit(limit)
    .offset(offset);

  res.json({
    scans: scans.map((s) => ({
      id: s.id,
      userId: s.userId,
      imagePath: s.imagePath,
      prediction: s.prediction,
      confidence: s.confidence,
      timestamp: s.timestamp,
    })),
    total: totalResult.count,
  });
});

router.get("/stats", async (_req, res): Promise<void> => {
  const [totals] = await db
    .select({
      totalScans: count(),
      averageConfidence: avg(scansTable.confidence),
    })
    .from(scansTable);

  const [normalCount] = await db
    .select({ count: count() })
    .from(scansTable)
    .where(eq(scansTable.prediction, "Normal"));

  const [abnormalCount] = await db
    .select({ count: count() })
    .from(scansTable)
    .where(eq(scansTable.prediction, "Abnormal"));

  res.json({
    totalScans: totals.totalScans,
    normalCount: normalCount.count,
    abnormalCount: abnormalCount.count,
    averageConfidence: Number(totals.averageConfidence ?? 0),
  });
});

export default router;
