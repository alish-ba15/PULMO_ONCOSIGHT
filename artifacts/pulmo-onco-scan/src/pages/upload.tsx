import { useState, useCallback } from "react";
import { Layout } from "@/components/layout/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { usePredict } from "@workspace/api-client-react";
import { UploadCloud, FileImage, AlertTriangle, CheckCircle, Activity, Loader2, RefreshCw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [animatedProgress, setAnimatedProgress] = useState(0);

  const predict = usePredict();

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
    }
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (selectedFile: File) => {
    if (!selectedFile.type.startsWith('image/')) {
      toast.error("Invalid file type. Please upload an image (PNG/JPEG).");
      return;
    }
    
    setFile(selectedFile);
    predict.reset();
    
    const objectUrl = URL.createObjectURL(selectedFile);
    setPreview(objectUrl);
  };

  const handleAnalyze = () => {
    if (!file) return;
    
    // Reset progress animation
    setAnimatedProgress(0);
    
    predict.mutate(
      { data: { image: file } },
      {
        onSuccess: (data) => {
          // Animate the progress bar up to the confidence level
          const target = data.confidence * 100;
          let current = 0;
          const interval = setInterval(() => {
            current += 2;
            if (current >= target) {
              setAnimatedProgress(target);
              clearInterval(interval);
            } else {
              setAnimatedProgress(current);
            }
          }, 20);
        },
        onError: () => {
          toast.error("Analysis failed. Please try again.");
        }
      }
    );
  };

  const reset = () => {
    setFile(null);
    setPreview(null);
    predict.reset();
    setAnimatedProgress(0);
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-heading font-bold mb-2">Scan Analysis</h1>
          <p className="text-muted-foreground">Upload a patient CT scan slice for immediate AI classification.</p>
        </div>

        <div className="grid md:grid-cols-[1fr_300px] gap-8 items-start">
          <div className="space-y-6">
            {!file ? (
              <Card 
                className={cn(
                  "border-dashed border-2 bg-secondary/20 transition-all duration-200",
                  isDragging ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
                )}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              >
                <CardContent className="flex flex-col items-center justify-center py-24 text-center">
                  <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mb-6">
                    <UploadCloud className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-xl font-medium mb-2">Upload CT Scan</h3>
                  <p className="text-sm text-muted-foreground mb-6 max-w-xs">
                    Drag and drop your DICOM/PNG file here, or click to browse files from your computer.
                  </p>
                  <label>
                    <Button variant="secondary" className="cursor-pointer" asChild>
                      <span>Browse Files</span>
                    </Button>
                    <input 
                      type="file" 
                      className="hidden" 
                      accept="image/png, image/jpeg" 
                      onChange={handleFileChange}
                    />
                  </label>
                </CardContent>
              </Card>
            ) : (
              <Card className="overflow-hidden border-border bg-card">
                <div className="relative aspect-square md:aspect-video bg-black/50 flex items-center justify-center p-4">
                  {preview && (
                    <img 
                      src={preview} 
                      alt="Scan Preview" 
                      className="max-w-full max-h-full object-contain rounded shadow-lg"
                    />
                  )}
                  {predict.isPending && (
                    <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex flex-col items-center justify-center">
                      <Activity className="w-12 h-12 text-primary animate-pulse mb-4" />
                      <p className="text-lg font-medium animate-pulse">Running Neural Analysis...</p>
                      <p className="text-sm text-muted-foreground">Extracting features</p>
                    </div>
                  )}
                </div>
                <div className="p-4 bg-secondary flex items-center justify-between border-t border-border">
                  <div className="flex items-center gap-3 overflow-hidden">
                    <FileImage className="w-5 h-5 text-muted-foreground shrink-0" />
                    <span className="text-sm font-medium truncate">{file.name}</span>
                    <span className="text-xs text-muted-foreground shrink-0">
                      {(file.size / 1024 / 1024).toFixed(2)} MB
                    </span>
                  </div>
                  <Button variant="ghost" size="sm" onClick={reset} disabled={predict.isPending}>
                    <RefreshCw className="w-4 h-4 mr-2" /> Replace
                  </Button>
                </div>
              </Card>
            )}

            {file && !predict.data && !predict.isPending && (
              <Button 
                size="lg" 
                className="w-full h-14 text-lg" 
                onClick={handleAnalyze}
              >
                <Activity className="w-5 h-5 mr-2" />
                Analyze Scan
              </Button>
            )}
          </div>

          <div className="sticky top-24">
            <Card className="border-border bg-card/50 backdrop-blur">
              <CardHeader>
                <CardTitle>Results</CardTitle>
                <CardDescription>AI Model Classification</CardDescription>
              </CardHeader>
              <CardContent>
                <AnimatePresence mode="wait">
                  {!predict.data && !predict.isPending && (
                    <motion.div 
                      key="empty"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-center py-8 text-muted-foreground"
                    >
                      <MicroscopeIcon className="w-12 h-12 mx-auto mb-4 opacity-20" />
                      <p className="text-sm">Awaiting scan analysis...</p>
                    </motion.div>
                  )}

                  {predict.isPending && (
                    <motion.div 
                      key="loading"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-center py-8"
                    >
                      <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-4" />
                      <p className="text-sm text-muted-foreground">Processing image via CNN...</p>
                    </motion.div>
                  )}

                  {predict.data && (
                    <motion.div 
                      key="result"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="space-y-6"
                    >
                      <div className="flex flex-col items-center text-center">
                        <div className={cn(
                          "w-20 h-20 rounded-full flex items-center justify-center mb-4 border-4",
                          predict.data.prediction === "Abnormal" 
                            ? "bg-destructive/10 border-destructive text-destructive" 
                            : "bg-accent/10 border-accent text-accent"
                        )}>
                          {predict.data.prediction === "Abnormal" ? (
                            <AlertTriangle className="w-10 h-10" />
                          ) : (
                            <CheckCircle className="w-10 h-10" />
                          )}
                        </div>
                        <h3 className={cn(
                          "text-2xl font-bold font-heading uppercase tracking-widest",
                          predict.data.prediction === "Abnormal" ? "text-destructive" : "text-accent"
                        )}>
                          {predict.data.prediction}
                        </h3>
                      </div>

                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Model Confidence</span>
                          <span className="font-bold">{(predict.data.confidence * 100).toFixed(1)}%</span>
                        </div>
                        <Progress 
                          value={animatedProgress} 
                          className="h-2" 
                          indicatorClassName={
                            predict.data.prediction === "Abnormal" ? "bg-destructive" : "bg-accent"
                          }
                        />
                      </div>

                      <div className="pt-4 border-t border-border space-y-3 text-xs text-muted-foreground">
                        <div className="flex justify-between">
                          <span>Timestamp:</span>
                          <span className="text-foreground">{new Date(predict.data.timestamp).toLocaleString()}</span>
                        </div>
                        {predict.data.scanId && (
                          <div className="flex justify-between">
                            <span>Scan ID:</span>
                            <span className="text-foreground font-mono">SCN-{predict.data.scanId}</span>
                          </div>
                        )}
                        <div className="flex justify-between">
                          <span>Model Version:</span>
                          <span className="text-foreground">v1.0-DUHS</span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}

function MicroscopeIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 18h8" />
      <path d="M3 22h18" />
      <path d="M14 22a7 7 0 1 0 0-14h-1" />
      <path d="M9 14h2" />
      <path d="M9 12a2 2 0 0 1-2-2V6h6v4a2 2 0 0 1-2 2Z" />
      <path d="M12 6V3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3" />
    </svg>
  );
}