import React from "react";
import {
  Droplets,
  ShieldAlert,
  DollarSign,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Info,
} from "lucide-react";

export interface CarAnalysis {
  dirtLevel: {
    category: string;
    score: number;
    description: string;
  };
  washRecommendation: {
    package: string;
    price: number;
    description: string;
    estimatedTime: string;
  };
  damageAssessment: {
    severity: string;
    score: number;
    items: {
      type: string;
      location: string;
      description: string;
      severity: string;
    }[];
  };
  safetyFlags: {
    issue: string;
    recommendation: string;
    riskLevel: string;
  }[];
  overallSummary: string;
}

function dirtColor(category: string) {
  const c = category.toLowerCase();
  if (c === "clean" || c === "light") return "text-scan-clean";
  if (c === "moderate") return "text-scan-moderate";
  return "text-scan-dirty";
}

function damageColor(severity: string) {
  const s = severity.toLowerCase();
  if (s === "none" || s === "minor") return "text-scan-damage-low";
  if (s === "moderate") return "text-scan-damage-medium";
  return "text-scan-damage-high";
}

function severityBadge(level: string) {
  const s = level.toLowerCase();
  if (s === "low")
    return "bg-scan-clean/15 text-scan-clean border border-scan-clean/30";
  if (s === "medium")
    return "bg-scan-moderate/15 text-scan-moderate border border-scan-moderate/30";
  return "bg-scan-dirty/15 text-scan-dirty border border-scan-dirty/30";
}

function progressBar(score: number, variant: "dirt" | "damage") {
  let color = "bg-scan-clean";
  if (variant === "dirt") {
    if (score > 70) color = "bg-scan-dirty";
    else if (score > 35) color = "bg-scan-moderate";
  } else {
    if (score > 70) color = "bg-scan-damage-high";
    else if (score > 35) color = "bg-scan-damage-medium";
  }

  return (
    <div className="w-full h-2 rounded-full bg-muted overflow-hidden">
      <div
        className={`h-full rounded-full transition-all duration-700 ${color}`}
        style={{ width: `${score}%` }}
      />
    </div>
  );
}

const ScanReport: React.FC<{ data: CarAnalysis }> = ({ data }) => {
  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="rounded-lg scan-gradient border border-border p-5 animate-fade-up">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-primary mt-0.5 shrink-0" />
          <p className="text-sm leading-relaxed text-foreground/90">
            {data.overallSummary}
          </p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        {/* Dirt Level */}
        <div
          className="rounded-lg bg-card border border-border p-5 shadow-sm animate-fade-up"
          style={{ animationDelay: "80ms" }}
        >
          <div className="flex items-center gap-2 mb-4">
            <Droplets className="w-5 h-5 text-primary" />
            <h3 className="font-display font-semibold text-base">Dirt Level</h3>
          </div>
          <div className="flex items-baseline justify-between mb-2">
            <span
              className={`font-display text-2xl font-bold ${dirtColor(
                data.dirtLevel.category
              )}`}
            >
              {data.dirtLevel.category}
            </span>
            <span className="text-sm text-muted-foreground tabular-nums">
              {data.dirtLevel.score}/100
            </span>
          </div>
          {progressBar(data.dirtLevel.score, "dirt")}
          <p className="text-sm text-muted-foreground mt-3">
            {data.dirtLevel.description}
          </p>
        </div>

        {/* Wash Recommendation */}
        <div
          className="rounded-lg bg-card border border-border p-5 shadow-sm animate-fade-up"
          style={{ animationDelay: "160ms" }}
        >
          <div className="flex items-center gap-2 mb-4">
            <DollarSign className="w-5 h-5 text-primary" />
            <h3 className="font-display font-semibold text-base">
              Recommended Wash
            </h3>
          </div>
          <p className="font-display text-xl font-bold text-foreground">
            {data.washRecommendation.package}
          </p>
          <div className="flex items-center gap-4 mt-2">
            <span className="text-2xl font-bold text-primary tabular-nums">
              ${data.washRecommendation.price.toFixed(2)}
            </span>
            <span className="flex items-center gap-1 text-sm text-muted-foreground">
              <Clock className="w-4 h-4" />
              {data.washRecommendation.estimatedTime}
            </span>
          </div>
          <p className="text-sm text-muted-foreground mt-3">
            {data.washRecommendation.description}
          </p>
        </div>
      </div>

      {/* Damage Assessment */}
      <div
        className="rounded-lg bg-card border border-border p-5 shadow-sm animate-fade-up"
        style={{ animationDelay: "240ms" }}
      >
        <div className="flex items-center gap-2 mb-4">
          <ShieldAlert className="w-5 h-5 text-primary" />
          <h3 className="font-display font-semibold text-base">
            Damage Assessment
          </h3>
        </div>
        <div className="flex items-baseline justify-between mb-2">
          <span
            className={`font-display text-2xl font-bold ${damageColor(
              data.damageAssessment.severity
            )}`}
          >
            {data.damageAssessment.severity}
          </span>
          <span className="text-sm text-muted-foreground tabular-nums">
            {data.damageAssessment.score}/100
          </span>
        </div>
        {progressBar(data.damageAssessment.score, "damage")}

        {data.damageAssessment.items.length > 0 && (
          <div className="mt-4 space-y-2">
            {data.damageAssessment.items.map((item, i) => (
              <div
                key={i}
                className="flex items-start gap-3 rounded-md bg-muted/50 p-3"
              >
                <span
                  className={`text-xs font-medium px-2 py-0.5 rounded-full shrink-0 mt-0.5 ${severityBadge(
                    item.severity
                  )}`}
                >
                  {item.severity}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground capitalize">
                    {item.type.replace("_", " ")} — {item.location}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {data.damageAssessment.items.length === 0 && (
          <div className="flex items-center gap-2 mt-3 text-scan-clean text-sm">
            <CheckCircle2 className="w-4 h-4" />
            No visible damage detected
          </div>
        )}
      </div>

      {/* Safety Flags */}
      {data.safetyFlags.length > 0 && (
        <div
          className="rounded-lg bg-card border border-destructive/30 p-5 shadow-sm animate-fade-up"
          style={{ animationDelay: "320ms" }}
        >
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="w-5 h-5 text-destructive" />
            <h3 className="font-display font-semibold text-base">
              Safety Flags
            </h3>
          </div>
          <div className="space-y-3">
            {data.safetyFlags.map((flag, i) => (
              <div
                key={i}
                className="flex items-start gap-3 rounded-md bg-destructive/5 p-3"
              >
                <span
                  className={`text-xs font-medium px-2 py-0.5 rounded-full shrink-0 mt-0.5 ${severityBadge(
                    flag.riskLevel
                  )}`}
                >
                  {flag.riskLevel}
                </span>
                <div>
                  <p className="text-sm font-medium text-foreground">
                    {flag.issue}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {flag.recommendation}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {data.safetyFlags.length === 0 && (
        <div
          className="flex items-center gap-2 rounded-lg bg-scan-clean/10 border border-scan-clean/30 p-4 text-scan-clean text-sm font-medium animate-fade-up"
          style={{ animationDelay: "320ms" }}
        >
          <CheckCircle2 className="w-5 h-5" />
          No safety concerns — vehicle is safe to wash
        </div>
      )}
    </div>
  );
};

export default ScanReport;
