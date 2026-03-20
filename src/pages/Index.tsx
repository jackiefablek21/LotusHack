import React, { useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ScanLine, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import CarImageUpload from "@/components/CarImageUpload";
import ScanReport, { type CarAnalysis } from "@/components/ScanReport";

const Index = () => {
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [report, setReport] = useState<CarAnalysis | null>(null);

  const handleImageSelected = useCallback((base64: string, preview: string) => {
    setImageBase64(base64);
    setPreviewUrl(preview);
    setReport(null);
  }, []);

  const handleClear = useCallback(() => {
    setImageBase64(null);
    setPreviewUrl(null);
    setReport(null);
  }, []);

  const handleAnalyze = useCallback(async () => {
    if (!imageBase64) return;
    setIsAnalyzing(true);
    try {
      const { data, error } = await supabase.functions.invoke("analyze-car", {
        body: { imageBase64 },
      });

      if (error) {
        console.error("Analysis error:", error);
        toast.error("Analysis failed. Please try again.");
        return;
      }

      if (data?.error) {
        toast.error(data.error);
        return;
      }

      setReport(data as CarAnalysis);
    } catch (e) {
      console.error(e);
      toast.error("Something went wrong.");
    } finally {
      setIsAnalyzing(false);
    }
  }, [imageBase64]);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="container max-w-4xl py-4 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
            <ScanLine className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-display text-lg font-bold leading-tight tracking-tight">
              AI Car Scanner
            </h1>
            <p className="text-xs text-muted-foreground">
              IoT Camera Simulation · Dirt & Damage Analysis
            </p>
          </div>
        </div>
      </header>

      <main className="container max-w-4xl py-8 px-4 space-y-8">
        {/* Upload Section */}
        <section className="space-y-4">
          <div>
            <h2 className="font-display text-xl font-semibold tracking-tight">
              Vehicle Intake Scan
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              Upload a photo of the vehicle to scan for dirt level, calculate
              wash pricing, and assess existing damage for provider safety.
            </p>
          </div>

          <CarImageUpload
            onImageSelected={handleImageSelected}
            isAnalyzing={isAnalyzing}
            previewUrl={previewUrl}
            onClear={handleClear}
          />

          {imageBase64 && !report && (
            <div className="flex gap-3">
              <Button
                onClick={handleAnalyze}
                disabled={isAnalyzing}
                className="active:scale-[0.97] transition-transform"
              >
                {isAnalyzing ? (
                  <>
                    <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                    Scanning…
                  </>
                ) : (
                  <>
                    <ScanLine className="w-4 h-4" />
                    Run AI Scan
                  </>
                )}
              </Button>
            </div>
          )}
        </section>

        {/* Report */}
        {report && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold tracking-tight">
                Scan Report
              </h2>
              <Button
                variant="outline"
                size="sm"
                onClick={handleClear}
                className="active:scale-[0.97] transition-transform"
              >
                <RotateCcw className="w-4 h-4 mr-1" />
                New Scan
              </Button>
            </div>
            <ScanReport data={report} />
          </section>
        )}
      </main>
    </div>
  );
};

export default Index;
