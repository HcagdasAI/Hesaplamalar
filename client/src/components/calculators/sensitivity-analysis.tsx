import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Grid3X3 } from "lucide-react";

interface SensitivityAnalysisProps {
  profitMargins: number[];
  discountRates: number[];
  selectedProfitMargin: number;
  selectedDiscountRate: number;
  sensitivityMatrix: number[][];
  formatValue: (value: number) => string;
  profitLabel?: string;
  discountLabel?: string;
}

export function SensitivityAnalysis({
  profitMargins,
  discountRates,
  selectedProfitMargin,
  selectedDiscountRate,
  sensitivityMatrix,
  formatValue,
  profitLabel = "Kar",
  discountLabel = "İnd.",
}: SensitivityAnalysisProps) {
  return (
    <Card className="border-primary/20" data-testid="card-sensitivity-analysis">
      <CardHeader className="pb-4">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <Grid3X3 className="w-5 h-5 text-primary" />
          Duyarlılık Analizi
        </h2>
        <p className="text-sm text-muted-foreground">
          Farklı {profitLabel.toLowerCase()} oranı ve {discountLabel.toLowerCase()}irgeme oranı kombinasyonlarına göre EUR değerleri
        </p>
      </CardHeader>
      <CardContent className="p-4 md:p-6">
        <div className="overflow-x-auto">
          <table className="w-full text-sm" data-testid="table-sensitivity">
            <thead>
              <tr>
                <th className="p-2 text-left font-medium text-muted-foreground border-b">
                  <div className="flex items-center gap-1">
                    <span>{profitLabel}</span>
                    <span className="text-xs">\</span>
                    <span>{discountLabel}</span>
                  </div>
                </th>
                {discountRates.map(dr => (
                  <th 
                    key={dr} 
                    className={`p-2 text-center font-medium border-b ${
                      Math.abs(dr - selectedDiscountRate) < 0.001 
                        ? "bg-chart-2/20 text-chart-2" 
                        : "text-muted-foreground"
                    }`}
                  >
                    %{(dr * 100).toFixed(1)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {profitMargins.map((pm, pmIndex) => (
                <tr key={pm}>
                  <td 
                    className={`p-2 font-medium border-b ${
                      Math.abs(pm - selectedProfitMargin) < 0.001 
                        ? "bg-primary/20 text-primary" 
                        : "text-muted-foreground"
                    }`}
                  >
                    %{(pm * 100).toFixed(0)}
                  </td>
                  {discountRates.map((dr, drIndex) => {
                    const isSelected = Math.abs(pm - selectedProfitMargin) < 0.001 && Math.abs(dr - selectedDiscountRate) < 0.001;
                    const value = sensitivityMatrix[pmIndex][drIndex];
                    return (
                      <td 
                        key={dr} 
                        className={`p-2 text-center border-b transition-colors ${
                          isSelected 
                            ? "bg-primary text-primary-foreground font-bold" 
                            : Math.abs(pm - selectedProfitMargin) < 0.001
                              ? "bg-primary/10"
                              : Math.abs(dr - selectedDiscountRate) < 0.001
                                ? "bg-chart-2/10"
                                : ""
                        }`}
                        data-testid={isSelected ? "cell-selected" : undefined}
                      >
                        {formatValue(value)}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-primary rounded" />
            <span>Seçili Değer</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-primary/20 rounded" />
            <span>Seçili {profitLabel} Oranı Satırı</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-chart-2/20 rounded" />
            <span>Seçili İndirgeme Oranı Sütunu</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
