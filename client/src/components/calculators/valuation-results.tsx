import { Card, CardContent } from "@/components/ui/card";
import { Euro } from "lucide-react";

interface ValuationResultsProps {
  eurValue: number;
  tryValue: number;
  isValid: boolean;
  formatCurrency: (value: number, currency: "EUR" | "TRY") => string;
}

export function ValuationResults({
  eurValue,
  tryValue,
  isValid,
  formatCurrency,
}: ValuationResultsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mb-8">
      <Card className="border-primary/30 bg-gradient-to-br from-primary/5 to-primary/10">
        <CardContent className="p-6 md:p-8 text-center">
          <div className="flex items-center justify-center gap-2 mb-3">
            <Euro className="w-6 h-6 text-primary" />
            <span className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
              EUR Değeri
            </span>
          </div>
          {isValid ? (
            <p className="text-3xl md:text-4xl lg:text-5xl font-bold text-primary" data-testid="text-result-eur">
              {formatCurrency(eurValue, "EUR")}
            </p>
          ) : (
            <p className="text-2xl md:text-3xl text-muted-foreground">---</p>
          )}
        </CardContent>
      </Card>

      <Card className="border-chart-2/30 bg-gradient-to-br from-chart-2/5 to-chart-2/10">
        <CardContent className="p-6 md:p-8 text-center">
          <div className="flex items-center justify-center gap-2 mb-3">
            <span className="text-lg font-bold text-chart-2">₺</span>
            <span className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
              TL Değeri
            </span>
          </div>
          {isValid ? (
            <p className="text-3xl md:text-4xl lg:text-5xl font-bold text-chart-2" data-testid="text-result-try">
              {formatCurrency(tryValue, "TRY")}
            </p>
          ) : (
            <p className="text-2xl md:text-3xl text-muted-foreground">---</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
