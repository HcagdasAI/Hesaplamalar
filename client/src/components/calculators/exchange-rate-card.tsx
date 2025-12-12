import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Euro, RefreshCw, ExternalLink } from "lucide-react";
import type { ExchangeRateData } from "@shared/schema";

interface ExchangeRateCardProps {
  exchangeData: ExchangeRateData | undefined;
  isLoading: boolean;
  error: Error | null;
  manualRate: number | null;
  onManualRateChange: (rate: number | null) => void;
  onRefresh: () => void;
}

export function ExchangeRateCard({
  exchangeData,
  isLoading,
  error,
  manualRate,
  onManualRateChange,
  onRefresh,
}: ExchangeRateCardProps) {
  return (
    <Card className="mb-6 border-primary/20">
      <CardContent className="p-4 md:p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-chart-2/10 rounded-lg">
              <Euro className="w-5 h-5 text-chart-2" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Güncel EUR/TRY Kuru</p>
              {isLoading ? (
                <Skeleton className="h-7 w-24 mt-1" />
              ) : error ? (
                <p className="text-destructive text-sm">Kur alınamadı</p>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-bold" data-testid="text-exchange-rate">
                    {exchangeData?.rate.toFixed(4)}
                  </span>
                  <Badge variant="secondary" className="text-xs">
                    {exchangeData?.source}
                  </Badge>
                </div>
              )}
              <div className="flex items-center gap-2 mt-1">
                <button
                  onClick={onRefresh}
                  className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
                  data-testid="button-refresh-rate"
                >
                  <RefreshCw className="w-3 h-3" />
                  Yenile
                </button>
                <a
                  href="https://www.tcmb.gov.tr/wps/wcm/connect/tr/tcmb+tr/main+page+site+area/bugun"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-xs text-primary hover:underline"
                  data-testid="link-tcmb"
                >
                  TCMB <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="manualExchangeRate" className="flex items-center gap-2 text-sm font-medium">
              <Euro className="w-4 h-4 text-muted-foreground" />
              Manuel Kur (opsiyonel)
            </Label>
            <Input
              id="manualExchangeRate"
              type="number"
              step="0.01"
              value={manualRate ?? ""}
              onChange={(e) => {
                const val = e.target.value;
                onManualRateChange(val ? Number(val) : null);
              }}
              className="h-12 text-base"
              placeholder="Boş = güncel kur"
              data-testid="input-manual-exchange-rate"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
