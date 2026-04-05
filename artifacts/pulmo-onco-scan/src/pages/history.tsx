import { Layout } from "@/components/layout/layout";
import { useGetHistory } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { Redirect } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, CheckCircle, Database, FileImage, Calendar, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState } from "react";

export default function HistoryPage() {
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const { data: history, isLoading: isHistoryLoading } = useGetHistory({ limit: 50 }, { 
    query: { enabled: isAuthenticated } 
  });
  const [searchTerm, setSearchTerm] = useState("");

  if (isAuthLoading) {
    return <Layout><div className="flex-1 flex items-center justify-center">Loading...</div></Layout>;
  }

  if (!isAuthenticated) {
    return <Redirect to="/login" />;
  }

  const scans = history?.scans || [];
  
  const filteredScans = scans.filter(scan => 
    scan.id.toString().includes(searchTerm) || 
    scan.prediction.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12 max-w-5xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-heading font-bold mb-2">Scan History</h1>
            <p className="text-muted-foreground">View and search past AI predictions.</p>
          </div>
          
          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search by ID or result..." 
              className="pl-9 bg-secondary/50 border-border"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {isHistoryLoading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map(i => (
              <Card key={i} className="border-border bg-card">
                <CardContent className="p-4 flex items-center gap-4">
                  <Skeleton className="h-16 w-16 rounded bg-secondary" />
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-5 w-32 bg-secondary" />
                    <Skeleton className="h-4 w-48 bg-secondary" />
                  </div>
                  <Skeleton className="h-8 w-24 bg-secondary" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredScans.length === 0 ? (
          <Card className="border-border bg-secondary/20 border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-16 text-center">
              <Database className="w-12 h-12 text-muted-foreground mb-4 opacity-50" />
              <h3 className="text-lg font-medium mb-1">No Scans Found</h3>
              <p className="text-sm text-muted-foreground">
                {searchTerm ? "No results match your search." : "You haven't analyzed any scans yet."}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {filteredScans.map((scan) => (
              <Card key={scan.id} className="border-border bg-card hover:border-primary/30 transition-colors overflow-hidden group">
                <div className="flex flex-col sm:flex-row">
                  <div className="w-full sm:w-32 h-32 bg-black/50 border-r border-border flex items-center justify-center shrink-0">
                    {scan.imagePath ? (
                      <img src={scan.imagePath} alt="Scan thumbnail" className="w-full h-full object-cover opacity-70 group-hover:opacity-100 transition-opacity" />
                    ) : (
                      <FileImage className="w-8 h-8 text-muted-foreground" />
                    )}
                  </div>
                  <CardContent className="p-5 flex-1 flex flex-col justify-center">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm text-muted-foreground bg-secondary px-2 py-0.5 rounded">
                          SCN-{scan.id}
                        </span>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(scan.timestamp).toLocaleString(undefined, {
                            month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
                          })}
                        </span>
                      </div>
                      <Badge 
                        variant="outline" 
                        className={
                          scan.prediction === "Abnormal" 
                            ? "bg-destructive/10 text-destructive border-destructive/20" 
                            : "bg-accent/10 text-accent border-accent/20"
                        }
                      >
                        {scan.prediction === "Abnormal" ? <AlertTriangle className="w-3 h-3 mr-1" /> : <CheckCircle className="w-3 h-3 mr-1" />}
                        {scan.prediction}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center gap-4 mt-auto">
                      <div className="flex-1">
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-muted-foreground">Confidence Score</span>
                          <span className="font-medium text-foreground">{(scan.confidence * 100).toFixed(1)}%</span>
                        </div>
                        <div className="w-full bg-secondary rounded-full h-1.5">
                          <div 
                            className={`h-1.5 rounded-full ${scan.prediction === "Abnormal" ? "bg-destructive" : "bg-accent"}`}
                            style={{ width: `${scan.confidence * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}