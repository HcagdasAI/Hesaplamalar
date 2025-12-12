import { useState, useMemo, useRef } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { useQuery } from "@tanstack/react-query";
import { Fuel, Euro, TrendingUp, Percent, Calendar, Droplets } from "lucide-react";
import type { ExchangeRateData } from "@shared/schema";

import { CalculatorLayout } from "@/components/calculators/calculator-layout";
import { ExchangeRateCard } from "@/components/calculators/exchange-rate-card";
import { ValuationResults } from "@/components/calculators/valuation-results";
import { SensitivityAnalysis } from "@/components/calculators/sensitivity-analysis";
import { ExportButton } from "@/components/calculators/export-button";
import { 
  formatCurrency, 
  formatCurrencyCompact, 
  formatPercent,
  calculateValuation,
  buildSensitivityMatrix 
} from "@/lib/valuation-utils";

const PROFIT_MARGINS = [0.02, 0.025, 0.03, 0.035, 0.04];
const DISCOUNT_RATES = [0.06, 0.065, 0.07, 0.075, 0.08, 0.085];

export default function AkaryakitIstasyonuDegerleme() {
  const calculatorRef = useRef<HTMLDivElement>(null);
  const [dailySalesLiters, setDailySalesLiters] = useState<number>(25000);
  const [pricePerLiter, setPricePerLiter] = useState<number>(1.5);
  const [operationalDays, setOperationalDays] = useState<number>(365);
  const [profitMargin, setProfitMargin] = useState<number>(0.03);
  const [discountRate, setDiscountRate] = useState<number>(0.07);
  const [manualExchangeRate, setManualExchangeRate] = useState<number | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const { data: exchangeData, isLoading: isLoadingExchange, error: exchangeError, refetch } = useQuery<ExchangeRateData>({
    queryKey: ["/api/exchange-rate"],
    refetchInterval: 60000,
    staleTime: 30000,
  });

  const effectiveExchangeRate = manualExchangeRate ?? exchangeData?.rate ?? 0;

  const baseRevenue = useMemo(() => {
    return dailySalesLiters * pricePerLiter * operationalDays;
  }, [dailySalesLiters, pricePerLiter, operationalDays]);

  const result = useMemo(() => {
    return calculateValuation(baseRevenue, profitMargin, discountRate, effectiveExchangeRate);
  }, [baseRevenue, profitMargin, discountRate, effectiveExchangeRate]);

  const sensitivityMatrix = useMemo(() => {
    return buildSensitivityMatrix(baseRevenue, PROFIT_MARGINS, DISCOUNT_RATES);
  }, [baseRevenue]);

  const isValidCalculation = result.eurValue > 0 && isFinite(result.eurValue);

  return (
    <CalculatorLayout>
      <div ref={calculatorRef} className="pb-8">
        <header className="text-center mb-8 md:mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-primary/10 rounded-lg">
              <Fuel className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight" data-testid="text-title">
              Akaryakıt İstasyonu Değerleme
            </h1>
          </div>
        </header>

        <ExchangeRateCard
          exchangeData={exchangeData}
          isLoading={isLoadingExchange}
          error={exchangeError}
          manualRate={manualExchangeRate}
          onManualRateChange={setManualExchangeRate}
          onRefresh={() => refetch()}
        />

        <Card className="mb-8">
          <CardHeader className="pb-2">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              İstasyon Bilgileri
            </h2>
          </CardHeader>
          <CardContent className="p-6 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="dailySalesLiters" className="flex items-center gap-2 text-sm font-medium">
                  <Droplets className="w-4 h-4 text-muted-foreground" />
                  Günlük Satış (Litre)
                </Label>
                <Input
                  id="dailySalesLiters"
                  type="number"
                  min={1}
                  value={dailySalesLiters}
                  onChange={(e) => setDailySalesLiters(Number(e.target.value) || 0)}
                  className="h-12 text-base"
                  placeholder="Örn: 25000"
                  data-testid="input-daily-sales-liters"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="pricePerLiter" className="flex items-center gap-2 text-sm font-medium">
                  <Euro className="w-4 h-4 text-muted-foreground" />
                  Litre Fiyatı (EUR)
                </Label>
                <Input
                  id="pricePerLiter"
                  type="number"
                  min={0.1}
                  step={0.01}
                  value={pricePerLiter}
                  onChange={(e) => setPricePerLiter(Number(e.target.value) || 0)}
                  className="h-12 text-base"
                  placeholder="Örn: 1.50"
                  data-testid="input-price-per-liter"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="operationalDays" className="flex items-center gap-2 text-sm font-medium">
                  <Calendar className="w-4 h-4 text-muted-foreground" />
                  Faal Gün Sayısı
                </Label>
                <Input
                  id="operationalDays"
                  type="number"
                  min={300}
                  max={365}
                  value={operationalDays}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (val >= 0 && val <= 365) setOperationalDays(val);
                  }}
                  className="h-12 text-base"
                  placeholder="300 - 365"
                  data-testid="input-operational-days"
                />
                <p className="text-xs text-muted-foreground">Min: 300, Max: 365 gün</p>
              </div>
            </div>

            <div className="space-y-6 pt-4 border-t">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="flex items-center gap-2 text-sm font-medium">
                    <TrendingUp className="w-4 h-4 text-muted-foreground" />
                    Kar Marjı
                  </Label>
                  <span className="text-2xl font-bold text-primary" data-testid="text-profit-margin">
                    {formatPercent(profitMargin)}
                  </span>
                </div>
                <div className="px-1">
                  <Slider
                    value={[profitMargin]}
                    onValueChange={(value) => setProfitMargin(value[0])}
                    min={0.02}
                    max={0.04}
                    step={0.005}
                    className="py-4"
                    data-testid="slider-profit-margin"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>%2</span>
                    <span>%2.5</span>
                    <span>%3</span>
                    <span>%3.5</span>
                    <span>%4</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="flex items-center gap-2 text-sm font-medium">
                    <Percent className="w-4 h-4 text-muted-foreground" />
                    İndirgeme Oranı
                  </Label>
                  <span className="text-2xl font-bold text-chart-2" data-testid="text-discount-rate">
                    {formatPercent(discountRate)}
                  </span>
                </div>
                <div className="px-1">
                  <Slider
                    value={[discountRate]}
                    onValueChange={(value) => setDiscountRate(value[0])}
                    min={0.06}
                    max={0.085}
                    step={0.005}
                    className="py-4"
                    data-testid="slider-discount-rate"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>%6</span>
                    <span>%6.5</span>
                    <span>%7</span>
                    <span>%7.5</span>
                    <span>%8</span>
                    <span>%8.5</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <ValuationResults
          eurValue={result.eurValue}
          tryValue={result.tryValue}
          isValid={isValidCalculation}
          formatCurrency={formatCurrency}
        />

        <footer className="mt-8 text-center text-sm text-muted-foreground">
          <p>
            Bu hesaplama aracı, akaryakıt istasyonunun potansiyel değerini tahmin etmek için kullanılır.
            Sonuçlar yalnızca bilgilendirme amaçlıdır.
          </p>
        </footer>
      </div>

      <div className="flex justify-center mb-8">
        <ExportButton
          targetRef={calculatorRef}
          fileName="akaryakit-istasyonu-degerleme"
          isExporting={isExporting}
          setIsExporting={setIsExporting}
        />
      </div>

      <SensitivityAnalysis
        profitMargins={PROFIT_MARGINS}
        discountRates={DISCOUNT_RATES}
        selectedProfitMargin={profitMargin}
        selectedDiscountRate={discountRate}
        sensitivityMatrix={sensitivityMatrix}
        formatValue={formatCurrencyCompact}
        profitLabel="Marj"
      />
    </CalculatorLayout>
  );
}
