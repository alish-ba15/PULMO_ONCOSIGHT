import { Layout } from "@/components/layout/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { useGetStats } from "@workspace/api-client-react";
import { ArrowRight, Brain, Database, ShieldAlert, Activity, CheckCircle2, ChevronRight, Microscope } from "lucide-react";

export default function Home() {
  const { data: stats } = useGetStats();

  return (
    <Layout>
      {/* Hero Section */}
      <section id="home" className="relative min-h-[90vh] flex items-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src="/images/hero-bg.png"
            alt="AI CT Scan Interface"
            className="w-full h-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/90 to-background/40"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent"></div>
          {/* Animated Orbs */}
          <motion.div
            animate={{
              x: [0, 30, 0],
              y: [0, -30, 0],
            }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-20 right-20 w-96 h-96 bg-primary/20 rounded-full blur-3xl"
          />
          <motion.div
            animate={{
              x: [0, -20, 0],
              y: [0, 20, 0],
            }}
            transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
            className="absolute bottom-20 left-20 w-80 h-80 bg-accent/20 rounded-full blur-3xl"
          />
          <motion.div
            animate={{
              x: [0, 15, 0],
              y: [0, 15, 0],
            }}
            transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-1/2 left-1/2 w-64 h-64 bg-primary/10 rounded-full blur-3xl"
          />

        </div>

        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="max-w-5xl mx-auto text-center"
          >
            <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-6">
              <Activity className="w-4 h-4" />
              <span>Trained on Pakistani Demographics</span>
            </div>
            <h3 className="text-5xl md:text-6xl font-bold font-heading leading-tight mb-6 tracking-tight">
              Lung Cancer Detection Trained On <span className="text-gradient">Local Data.</span>
            </h3>
            <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-7xl leading-relaxed">
              Western AI models drop in accuracy when applied to Pakistani CT scans due to demographic variance. PulmoOncoScan bridges the gap, trained specifically on DUHS data for authoritative, localized diagnostic support.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link href="/upload">
                <Button size="lg" className="text-base px-8 h-14 bg-primary text-primary-foreground hover:bg-primary/90">
                  Try Demo <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="outline" className="text-base px-8 h-14 border-border hover:bg-secondary">
                  Researcher Login
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Live Stats Bar */}
      <section className="border-y border-border bg-secondary/30 backdrop-blur-sm py-8">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="flex flex-col items-center justify-center text-center">
              <div className="text-4xl font-heading font-bold text-foreground mb-2">
                {stats?.totalScans || "1,204"}
              </div>
              <div className="text-sm text-muted-foreground uppercase tracking-wider font-semibold">Total Scans Analyzed</div>
            </div>
            <div className="flex flex-col items-center justify-center text-center">
              <div className="text-4xl font-heading font-bold text-primary mb-2">94.2%</div>
              <div className="text-sm text-muted-foreground uppercase tracking-wider font-semibold">Model Accuracy</div>
            </div>
            <div className="flex flex-col items-center justify-center text-center">
              <div className="text-4xl font-heading font-bold text-accent mb-2">
                {stats ? `${(stats.averageConfidence * 100).toFixed(1)}%` : "92.8%"}
              </div>
              <div className="text-sm text-muted-foreground uppercase tracking-wider font-semibold">Avg. Confidence</div>
            </div>
            <div className="flex flex-col items-center justify-center text-center">
              <div className="text-4xl font-heading font-bold text-foreground mb-2">0.97</div>
              <div className="text-sm text-muted-foreground uppercase tracking-wider font-semibold">AUC Score</div>
            </div>
          </div>
        </div>
      </section>

      {/* The Problem */}
      <section id="problem" className="py-15 relative">
        <div className="container mx-auto px-8 max-w-6xl">
          <div className="max-w-3xl mx-auto text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-heading font-bold mb-6">The Demographic Gap in Medical AI</h2>
            <p className="text-lg text-muted-foreground">
              Most commercial AI diagnostic tools are trained overwhelmingly on North American and European datasets. When deployed in South Asia, these models often experience a significant drop in sensitivity and specificity.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="bg-secondary/50 border-border hover:border-primary/50 transition-colors duration-300">
              <CardContent className="p-8">
                <ShieldAlert className="w-10 h-10 text-destructive mb-6" />
                <h3 className="text-xl font-heading font-bold mb-4">Dataset Bias</h3>
                <p className="text-muted-foreground">
                  Anatomical differences, varying prevalent co-morbidities (like TB), and different scanner calibrations in local hospitals cause off-the-shelf AI to misclassify lesions.
                </p>
              </CardContent>
            </Card>
            <Card className="bg-secondary/50 border-border hover:border-primary/50 transition-colors duration-300">
              <CardContent className="p-8">
                <Brain className="w-10 h-10 text-primary mb-6" />
                <h3 className="text-xl font-heading font-bold mb-4">False Negatives</h3>
                <p className="text-muted-foreground">
                  Standard models trained on LIDC-IDRI fail to detect subtle anomalous patterns specific to local demographics, leading to dangerous false negatives in early-stage screening.
                </p>
              </CardContent>
            </Card>
            <Card className="bg-secondary/50 border-border hover:border-primary/50 transition-colors duration-300">
              <CardContent className="p-8">
                <Database className="w-10 h-10 text-accent mb-6" />
                <h3 className="text-xl font-heading font-bold mb-4">Data Scarcity</h3>
                <p className="text-muted-foreground">
                  Until now, there has been a severe lack of annotated, clinically verified CT scan data from Pakistani patients available for training robust deep learning architectures.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* The Solution / Dataset */}
      <section id="solution" className="py-15 bg-secondary/30 border-y border-border overflow-hidden">
        <div className="container mx-auto px-8 max-w-6xl">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-3xl md:text-5xl font-heading font-bold mb-6">The DUHS Dataset</h2>
              <p className="text-lg text-muted-foreground mb-8">
                PulmoOncoScan was trained from the ground up using a proprietary dataset curated in collaboration with Dow University of Health Sciences. By training directly on the target demographic, we eliminate domain shift.
              </p>
              <ul className="space-y-4">
                {[
                  "Strictly balanced classes to prevent bias",
                  "High-resolution DICOM to PNG conversion",
                  "Radiologist-approved ground truth labels"
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <CheckCircle2 className="w-6 h-6 text-primary shrink-0" />
                    <span className="text-foreground font-medium">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="relative">
              <div className="absolute -inset-1 bg-gradient-to-r from-primary to-accent opacity-30 blur-2xl rounded-3xl"></div>
              <img
                src="/images/research-team.png"
                alt="Research Team"
                className="relative rounded-2xl border border-border shadow-2xl object-cover aspect-video"
              />
            </div>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-15">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-5xl font-heading font-bold text-center mb-16">Diagnostic Pipeline</h2>

          <div className="grid md:grid-cols-3 gap-8 relative">
            <div className="hidden md:block absolute top-1/2 left-[15%] right-[15%] h-0.5 bg-border -translate-y-1/2 z-0"></div>

            {[
              { step: "01", title: "Upload Scan", desc: "Drag and drop a patient's axial CT scan slice (PNG/JPEG) into the secure portal." },
              { step: "02", title: "Neural Analysis", desc: "Our custom CNN architecture extracts deep features and identifies subtle nodules." },
              { step: "03", title: "Clinical Output", desc: "Receive immediate classification (Normal/Abnormal) with a calibrated confidence score." }
            ].map((item, i) => (
              <div key={i} className="relative z-10 flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-full bg-background border-2 border-primary flex items-center justify-center text-xl font-heading font-bold text-primary mb-6 shadow-[0_0_20px_rgba(var(--primary),0.2)]">
                  {item.step}
                </div>
                <h3 className="text-xl font-heading font-bold mb-3">{item.title}</h3>
                <p className="text-muted-foreground">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benchmark Table */}
      <section id="benchmark" className="py-15 bg-secondary/30 border-y border-border">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="text-center mb-4">
            <h2 className="text-3xl md:text-5xl font-heading font-bold mb-6">Performance Benchmark</h2>
            <p className="text-lg text-muted-foreground">
              Evaluated strictly on the local test set. Our localized architecture significantly outperforms generic models applied out-of-the-box.
            </p>
          </div>

          <div className="overflow-x-auto rounded-xl border border-border bg-card shadow-xl">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-muted/50 border-b border-border">
                  <th className="p-4 font-heading font-semibold text-muted-foreground">Model Architecture</th>
                  <th className="p-4 font-heading font-semibold text-muted-foreground">Accuracy</th>
                  <th className="p-4 font-heading font-semibold text-muted-foreground">AUC Score</th>
                  <th className="p-4 font-heading font-semibold text-muted-foreground">F1 Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                <tr className="bg-primary/5 hover:bg-primary/10 transition-colors">
                  <td className="p-4 font-medium text-primary flex items-center gap-2">
                    <Microscope className="w-4 h-4" />
                    PulmoOncoScan (Ours)
                  </td>
                  <td className="p-4 font-bold text-foreground">94.2%</td>
                  <td className="p-4 font-bold text-foreground">0.97</td>
                  <td className="p-4 font-bold text-foreground">0.93</td>
                </tr>
                <tr className="hover:bg-muted/20 transition-colors">
                  <td className="p-4 text-muted-foreground">EfficientNetB0</td>
                  <td className="p-4">88.1%</td>
                  <td className="p-4">0.91</td>
                  <td className="p-4">0.87</td>
                </tr>
                <tr className="hover:bg-muted/20 transition-colors">
                  <td className="p-4 text-muted-foreground">ResNet50</td>
                  <td className="p-4">85.6%</td>
                  <td className="p-4">0.88</td>
                  <td className="p-4">0.84</td>
                </tr>
                <tr className="hover:bg-muted/20 transition-colors">
                  <td className="p-4 text-muted-foreground">VGG16</td>
                  <td className="p-4">82.3%</td>
                  <td className="p-4">0.85</td>
                  <td className="p-4">0.80</td>
                </tr>
                <tr className="hover:bg-muted/20 transition-colors">
                  <td className="p-4 text-muted-foreground">CheXNet</td>
                  <td className="p-4">79.8%</td>
                  <td className="p-4">0.83</td>
                  <td className="p-4">0.77</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section id="try" className="py-32 relative overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src="/images/model-arch.png"
            alt="Architecture"
            className="w-full h-full object-cover opacity-10"
          />
          <div className="absolute inset-0 bg-background/80"></div>
        </div>
        <div className="container mx-auto px-4 relative z-10 text-center max-w-3xl">
          <h2 className="text-4xl md:text-5xl font-heading font-bold mb-6">Ready to test the model?</h2>
          <p className="text-xl text-muted-foreground mb-10">
            Upload a CT scan and see the analysis in real-time. Fast, secure, and precise.
          </p>
          <Link href="/upload">
            <Button size="lg" className="text-lg px-10 h-16 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_0_30px_rgba(var(--primary),0.3)] hover:shadow-[0_0_40px_rgba(var(--primary),0.5)] transition-all">
              Launch Research Portal <ChevronRight className="ml-2 w-6 h-6" />
            </Button>
          </Link>
        </div>
      </section>
    </Layout>
  );
}