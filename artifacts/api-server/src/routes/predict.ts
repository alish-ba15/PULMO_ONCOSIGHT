import { Router, type IRouter } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { db, scansTable } from "@workspace/db";
import { authMiddleware, type AuthRequest } from "../lib/auth";

const router: IRouter = Router();

const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `scan-${uniqueSuffix}${path.extname(file.originalname)}`);
  },
});

const upload = multer({
  storage,
  fileFilter: (_req, file, cb) => {
    const allowed = ["image/jpeg", "image/jpg", "image/png", "image/dicom", "image/dcm"];
    if (allowed.includes(file.mimetype) || file.originalname.match(/\.(jpg|jpeg|png|dcm|dicom)$/i)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPEG, PNG, and DICOM images are allowed"));
    }
  },
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB
});

function simulatePrediction(imagePath: string): { prediction: "Normal" | "Abnormal"; confidence: number } {
  // Simulate AI model prediction based on file characteristics
  const stat = fs.statSync(imagePath);
  const seed = stat.size % 100;
  
  // Deterministic but varied simulation
  if (seed < 35) {
    return { prediction: "Abnormal", confidence: 0.85 + (seed / 100) * 0.12 };
  } else if (seed < 55) {
    return { prediction: "Normal", confidence: 0.75 + (seed / 100) * 0.20 };
  } else if (seed < 75) {
    return { prediction: "Abnormal", confidence: 0.70 + (seed / 100) * 0.25 };
  } else {
    return { prediction: "Normal", confidence: 0.80 + (seed / 100) * 0.18 };
  }
}

router.post("/predict", upload.single("image"), async (req: AuthRequest, res): Promise<void> => {
  if (!req.file) {
    res.status(400).json({ error: "BadRequest", message: "No image file provided" });
    return;
  }

  const { prediction, confidence } = simulatePrediction(req.file.path);

  // Determine userId from optional auth
  let userId: number | undefined;
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith("Bearer ")) {
    const { verifyJwt } = await import("../lib/auth");
    const payload = verifyJwt(authHeader.slice(7));
    if (payload) userId = payload.userId;
  }

  const [scan] = await db.insert(scansTable).values({
    userId: userId ?? null,
    imagePath: req.file.filename,
    prediction,
    confidence,
  }).returning();

  res.json({
    prediction: scan.prediction,
    confidence: scan.confidence,
    scanId: scan.id,
    timestamp: scan.timestamp,
  });
});

export default router;
