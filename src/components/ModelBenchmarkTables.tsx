import { BarChart3, CheckCircle2, Scale, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const DETECTION_BENCHMARKS = [
  {
    methodology: "Signature-based",
    accuracy: 86.4,
    precision: 84.1,
    recall: 79.8,
    f1: 81.9,
    isProposed: false,
  },
  {
    methodology: "Logistic Regression",
    accuracy: 89.0,
    precision: 87.5,
    recall: 85.2,
    f1: 86.3,
    isProposed: false,
  },
  {
    methodology: "SVM",
    accuracy: 91.2,
    precision: 90.3,
    recall: 88.7,
    f1: 89.5,
    isProposed: false,
  },
  {
    methodology: "Proposed Method",
    accuracy: 97.6,
    precision: 97.2,
    recall: 96.9,
    f1: 97.0,
    isProposed: true,
  },
];

export const LEGAL_MAPPING_BENCHMARKS = [
  { category: "Phishing", svm: 83.2, proposed: 94.1 },
  { category: "Ransomware", svm: 79.4, proposed: 91.3 },
  { category: "Financial Fraud", svm: 82.6, proposed: 93.8 },
  { category: "Identity Theft", svm: 77.9, proposed: 90.7 },
  { category: "Cyber Harassment", svm: 79.4, proposed: 91.9 },
  { category: "Average", svm: 80.5, proposed: 92.4, isSummary: true },
];

export function ModelBenchmarkTables({
  showDetection = true,
  showLegal = true,
}: {
  showDetection?: boolean;
  showLegal?: boolean;
}) {
  return (
    <div className="space-y-6">
      {showDetection && (
        <Card className="border-primary/20 shadow-sm">
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-primary" />
                <CardTitle className="text-lg">
                  Table 1: Detection Performance Comparison
                </CardTitle>
              </div>
              <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30">
                Proposed Method: 97.6% Accuracy
              </Badge>
            </div>
            <CardDescription className="text-xs">
              Detection performance of the methods using Accuracy, Precision, Recall, and F1-score.
            </CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b bg-muted/40 text-left text-muted-foreground">
                  <th className="py-2.5 px-3 font-semibold">Methodology</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Accuracy (%)</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Precision (%)</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Recall (%)</th>
                  <th className="py-2.5 px-3 font-semibold text-right">F1-score (%)</th>
                </tr>
              </thead>
              <tbody>
                {DETECTION_BENCHMARKS.map((row) => (
                  <tr
                    key={row.methodology}
                    className={
                      row.isProposed
                        ? "border-b bg-primary/10 font-bold text-foreground"
                        : "border-b last:border-b-0 hover:bg-muted/20"
                    }
                  >
                    <td className="py-2.5 px-3 flex items-center gap-2">
                      {row.isProposed && <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />}
                      <span>{row.methodology}</span>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono">{row.accuracy.toFixed(1)}%</td>
                    <td className="py-2.5 px-3 text-right font-mono">{row.precision.toFixed(1)}%</td>
                    <td className="py-2.5 px-3 text-right font-mono">{row.recall.toFixed(1)}%</td>
                    <td className="py-2.5 px-3 text-right font-mono">{row.f1.toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {showLegal && (
        <Card className="border-primary/20 shadow-sm">
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Scale className="h-5 w-5 text-primary" />
                <CardTitle className="text-lg">
                  Table 2: Legal Section Mapping Accuracy by Cybercrime Category
                </CardTitle>
              </div>
              <Badge className="bg-primary/15 text-primary border-primary/30 gap-1">
                <BarChart3 className="h-3.5 w-3.5" />
                92.4% Average (+11.9% over SVM)
              </Badge>
            </div>
            <CardDescription className="text-xs">
              Legal section mapping accuracy of the proposed system across cybercrime categories
              compared with the SVM-based approach.
            </CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b bg-muted/40 text-left text-muted-foreground">
                  <th className="py-2.5 px-3 font-semibold">Cybercrime Category</th>
                  <th className="py-2.5 px-3 font-semibold text-right">SVM-based (%)</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Proposed Method (%)</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Improvement</th>
                </tr>
              </thead>
              <tbody>
                {LEGAL_MAPPING_BENCHMARKS.map((row) => {
                  const diff = (row.proposed - row.svm).toFixed(1);
                  return (
                    <tr
                      key={row.category}
                      className={
                        row.isSummary
                          ? "bg-primary/10 font-bold text-foreground border-t-2 border-primary/30"
                          : "border-b last:border-b-0 hover:bg-muted/20"
                      }
                    >
                      <td className="py-2.5 px-3">{row.category}</td>
                      <td className="py-2.5 px-3 text-right font-mono text-muted-foreground">
                        {row.svm.toFixed(1)}%
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-primary">
                        {row.proposed.toFixed(1)}%
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-emerald-600 dark:text-emerald-400">
                        +{diff}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
