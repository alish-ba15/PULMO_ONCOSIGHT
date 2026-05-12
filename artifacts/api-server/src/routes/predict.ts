import { Router, type IRouter } from "express";
import multer from "multer";
import path from "path";
import axios from "axios";
import fs from "fs";
import { v4 as uuidv4 } from "uuid";
import { db, scansTable } from "@workspace/db";
import { type AuthRequest } from "../lib/auth";
import AdmZip from "adm-zip";

const router: IRouter = Router();

// In-memory store for background jobs
const jobs: Record<string, {
  status: string;
  result?: any;
  error?: string;
  dcmPaths?: any;
  uploadedFiles?: string[];
}> = {};

// Upload configuration
const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const outputBaseDir = path.join(process.cwd(), "outputs");
if (!fs.existsSync(outputBaseDir)) fs.mkdirSync(outputBaseDir, { recursive: true });

// Configure multer for multiple files
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}${path.extname(file.originalname)}`);
  },
});

const upload = multer({
  storage,
  fileFilter: (_req, file, cb) => {
    // Supported files: DICOM (.dcm, .dicom), ZIP, PNG, JPG, JPEG
    const allowedExtensions = /\.(dcm|dicom|zip|png|jpg|jpeg)$/i;
    if (file.originalname.match(allowedExtensions)) {
      cb(null, true);
    } else {
      cb(new Error("Only DCM, DICOM, ZIP, PNG, JPG, JPEG files are allowed"));
    }
  },
  limits: { fileSize: 500 * 1024 * 1024 }, // 500MB limit
});

// Helper: Extract ZIP file
const extractZip = async (zipPath: string, extractTo: string): Promise<string[]> => {
  const zip = new AdmZip(zipPath);
  zip.extractAllTo(extractTo, true);

  // Get all extracted files
  const extractedFiles = fs.readdirSync(extractTo);
  const dcmFiles = extractedFiles.filter(f =>
    f.toLowerCase().endsWith('.dcm') || f.toLowerCase().endsWith('.dicom')
  );

  return dcmFiles.map(f => path.join(extractTo, f));
};

// Helper: Group files by type
const groupFiles = (files: Express.Multer.File[]): {
  dicomFiles: string[];
  imageFiles: string[];
  zipFiles: string[];
} => {
  const result = {
    dicomFiles: [] as string[],
    imageFiles: [] as string[],
    zipFiles: [] as string[],
  };

  for (const file of files) {
    const ext = path.extname(file.originalname).toLowerCase();;
    if (ext === '.dcm' || ext === '.dicom') {
      result.dicomFiles.push(file.path);
    } else if (ext === '.zip') {
      result.zipFiles.push(file.path);
    } else if (ext === '.png' || ext === '.jpg' || ext === '.jpeg') {
      result.imageFiles.push(file.path);
    }
  }

  return result;
};

// POST /api/predict — Upload and start processing (supports multiple files)
router.post("/predict", upload.array("files", 10), async (req: AuthRequest, res): Promise<void> => {
  try {
    const files = req.files as Express.Multer.File[];

    if (!files || files.length === 0) {
      res.status(400).json({ error: "No files provided. Please upload DICOM, images, or ZIP files." });
      return;
    }

    const jobId = uuidv4();
    const jobDir = path.join(outputBaseDir, jobId);
    const extractedDir = path.join(jobDir, "extracted");

    if (!fs.existsSync(jobDir)) fs.mkdirSync(jobDir, { recursive: true });
    if (!fs.existsSync(extractedDir)) fs.mkdirSync(extractedDir, { recursive: true });

    // Group uploaded files
    const { dicomFiles, imageFiles, zipFiles } = groupFiles(files);
    let allDicomPaths: string[] = [...dicomFiles];
    console.log("=== FILE DEBUG ===");
    console.log("Files received:", files.map(f => ({ name: f.originalname, ext: path.extname(f.filename) })));
    console.log("DICOM files:", dicomFiles.length);
    console.log("Image files:", imageFiles.length);
    console.log("ZIP files:", zipFiles.length);
    console.log("==================");

    // Extract ZIP files
    for (const zipPath of zipFiles) {
      const extractedDicom = await extractZip(zipPath, extractedDir);
      allDicomPaths.push(...extractedDicom);
    }

    // For single images (PNG/JPG) — they need to be processed as individual cases
    const hasDicomFiles = allDicomPaths.length > 0;
    const hasImageFiles = imageFiles.length > 0;

    if (!hasDicomFiles && !hasImageFiles) {
      res.status(400).json({ error: "No valid DICOM or image files found in upload." });
      return;
    }

    // Job state: Initializing
    jobs[jobId] = {
      status: "processing",
      uploadedFiles: files.map(f => f.originalname),
      dcmPaths: {}
    };

    // Response for frontend polling
    res.json({ jobId, fileCount: files.length, hasDicom: hasDicomFiles, hasImages: hasImageFiles });

    // Background process to communicate with FastAPI
    (async () => {
      try {
        let pipelineResult;
        console.log("hasDicomFiles:", hasDicomFiles);
        console.log("hasImageFiles:", hasImageFiles);

        // Case 1: DICOM files (CT scan series)
        if (hasDicomFiles) {
          // Save list of DICOM paths for the job
          jobs[jobId].dcmPaths = allDicomPaths;

          // For DICOM series, we need to pass the directory containing all DICOMs
          // FastAPI expects input_path to be either a single DICOM or a directory
          const inputDir = path.dirname(allDicomPaths[0]);
          const normalizedInputPath = inputDir.replace(/\\/g, "/");
          const normalizedOutputDir = jobDir.replace(/\\/g, "/");

          const response = await axios.post("http://127.0.0.1:5000/process", {
            input_path: normalizedInputPath,
            output_dir: normalizedOutputDir,
            file_type: "dicom_series"
          }, { timeout: 300000 });

          pipelineResult = response.data;
        }
        // Case 2: Single images (PNG/JPG) — process each separately or as batch
        else if (hasImageFiles) {
          const results = [];

          for (const imagePath of imageFiles) {
            const response = await axios.post("http://127.0.0.1:5000/process-image", {
              input_path: imagePath.replace(/\\/g, "/"),
              output_dir: jobDir.replace(/\\/g, "/"),
            }, { timeout: 120000 });

            results.push(response.data);
          }

          pipelineResult = results.length === 1 ? results[0] : {
            patient_name: "Unknown",
            patient_id: "N/A",
            final_prediction: results.some(r => r.final_prediction === "Malignant") ? "Malignant" :
              results.some(r => r.final_prediction === "Benign") ? "Benign" : "Normal",
            slices: results.flatMap(r => r.slices),
            kept: results.reduce((a, r) => a + r.kept, 0),
            total: results.length,
            discarded_small: 0
          };

          const dcmPathsMap: Record<string, string> = {};
          for (const r of results) {
            for (const slice of r.slices) {
              dcmPathsMap[slice.name] = slice.image;
            }
          }
          jobs[jobId].dcmPaths = dcmPathsMap;
        }
        // Save to database
        await db.insert(scansTable).values({
          userId: req.user?.userId ?? null,
          imagePath: null,
          prediction: pipelineResult.final_prediction,
          confidence: (pipelineResult.abnormal_percentage || 0) / 100,
          totalSlices: pipelineResult.total_slices,
          validSlices: pipelineResult.valid_slices,
          malignantCount: pipelineResult.malignant_count,
          benignCount: pipelineResult.benign_count,
          normalCount: pipelineResult.normal_count,
          probabilities: pipelineResult.probabilities
        }).catch(e => console.error("DB insert failed:", e));

        // Job done mark karo
        jobs[jobId] = {
          status: "done",
          result: pipelineResult,
          dcmPaths: jobs[jobId].dcmPaths,
          uploadedFiles: jobs[jobId].uploadedFiles
        };

      } catch (error: any) {
        console.error("AI SERVER ERROR:", error.response?.data || error.message);
        jobs[jobId] = {
          status: "error",
          error: error.response?.data?.detail || "AI Processing failed",
          uploadedFiles: jobs[jobId].uploadedFiles
        };
      } finally {
        // Clean up uploaded files (optional — keep for debugging)
        // Commented out to keep files for debugging
        // for (const file of files) {
        //   if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
        // }
        // if (fs.existsSync(extractedDir)) fs.rmSync(extractedDir, { recursive: true, force: true });
      }
    })();

  } catch (e) {
    console.error("SERVER ROUTE ERROR:", e);
    res.status(500).json({ error: String(e) });
  }
});

// GET /api/predict/status/:jobId — Polling endpoint
router.get("/predict/status/:jobId", (req, res) => {
  const job = jobs[req.params.jobId];
  if (!job) {
    res.status(404).json({ error: "Job not found" });
    return;
  }
  res.json(job);
});

// GET /api/predict/result/:jobId — Get final result
router.get("/predict/result/:jobId", (req, res) => {
  const job = jobs[req.params.jobId];
  if (!job) {
    res.status(404).json({ error: "Job not found" });
    return;
  }

  if (job.status === "done") {
    res.json({ status: "done", result: job.result });
  } else if (job.status === "error") {
    res.json({ status: "error", error: job.error });
  } else {
    res.json({ status: "processing" });
  }
});

// GET /api/predict/slice/:jobId/:sliceName — Render specific slice image
router.get("/predict/slice/:jobId/:sliceName", async (req, res) => {
  const { jobId, sliceName } = req.params;
  const job = jobs[jobId];

  if (!job || !job.dcmPaths || !job.dcmPaths[sliceName]) {
    return res.status(404).json({ error: "Slice image data not found" });
  }

  const pathOrBase64 = job.dcmPaths[sliceName];

  // PNG ke liye seedha return karo
  if (!pathOrBase64.includes("/") && !pathOrBase64.includes("\\")) {
    return res.json({ image: pathOrBase64 });
  }

  // DICOM ke liye FastAPI call karo
  try {
    const response = await axios.get(`http://127.0.0.1:5000/render-slice`, {
      params: { dcm_path: pathOrBase64 }
    });
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: "Failed to render slice" });
  }
});

export default router;