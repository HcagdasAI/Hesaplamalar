import { useState, useMemo, useRef } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import { Building2, Euro, TrendingUp, Percent, Calendar, Users, RefreshCw, ExternalLink, Download, Grid3X3 } from "lucide-react";
import html2canvas from "html2canvas";
import type { ExchangeRateData, ValuationResult } from "@shared/schema";

function roundToNearest(value: number, nearest: number): number {
  return Math.round(value / nearest) * nearest;
}

function formatCurrency(value: number, currency: "EUR" | "TRY"): string {
  const rounded = currency === "EUR" ? roundToNearest(value, 5000) : roundToNearest(value, 50000);
  return new Intl.NumberFormat(currency === "EUR" ? "de-DE" : "tr-TR", {
    style: "currency",
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(rounded);
}

function formatCurrencyCompact(value: number): string {
  const rounded = roundToNearest(value, 5000);
  if (rounded >= 1000000) {
    return `${(rounded / 1000000).toFixed(1)}M`;
  }
  return `${(rounded / 1000).toFixed(0)}K`;
}

function formatPercent(value: number): string {
  return `%${(value * 100).toFixed(1)}`;
}

const PROFIT_MARGINS = [0.30, 0.35, 0.40, 0.45, 0.50];
const DISCOUNT_RATES = [0.06, 0.065, 0.07, 0.075, 0.08, 0.085];

export default function Home() {
  const calculatorRef = useRef<HTMLDivElement>(null);
  const [roomCount, setRoomCount] = useState<number>(100);
  const [roomPrice, setRoomPrice] = useState<number>(150);
  const [operationalDays, setOperationalDays] = useState<number>(300);
  const [occupancyRate, setOccupancyRate] = useState<number>(70);
  const [profitMargin, setProfitMargin] = useState<number>(0.40);
  const [discountRate, setDiscountRate] = useState<number>(0.07);
  const [manualExchangeRate, setManualExchangeRate] = useState<number | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const { data: exchangeData, isLoading: isLoadingExchange, error: exchangeError, refetch } = useQuery<ExchangeRateData>({
    queryKey: ["/api/exchange-rate"],
    refetchInterval: 60000,
    staleTime: 30000,
  });

  const effectiveExchangeRate = manualExchangeRate ?? exchangeData?.rate ?? 0;

  const result: ValuationResult = useMemo(() => {
    if (!effectiveExchangeRate || effectiveExchangeRate <= 0) {
      return { eurValue: 0, tryValue: 0 };
    }

    const occupancyDecimal = occupancyRate / 100;
    const eurValue = (roomCount * roomPrice * operationalDays * occupancyDecimal * profitMargin) / discountRate;
    const tryValue = eurValue * effectiveExchangeRate;

    return { eurValue, tryValue };
  }, [roomCount, roomPrice, operationalDays, occupancyRate, profitMargin, discountRate, effectiveExchangeRate]);

  const sensitivityMatrix = useMemo(() => {
    const occupancyDecimal = occupancyRate / 100;
    const baseValue = roomCount * roomPrice * operationalDays * occupancyDecimal;
    
    return PROFIT_MARGINS.map(pm => 
      DISCOUNT_RATES.map(dr => (baseValue * pm) / dr)
    );
  }, [roomCount, roomPrice, operationalDays, occupancyRate]);

  const isValidCalculation = result.eurValue > 0 && isFinite(result.eurValue);

  const handleExportImage = async () => {
    if (!calculatorRef.current) return;
    
    setIsExporting(true);
    try {
      const canvas = await html2canvas(calculatorRef.current, {
        backgroundColor: "#dfe6e0",
        scale: 2,
        useCORS: true,
        logging: false,
      });
      
      const link = document.createElement("a");
      link.download = `otel-degerleme-${new Date().toISOString().split("T")[0]}.jpg`;
      link.href = canvas.toDataURL("image/jpeg", 0.95);
      link.click();
    } catch (error) {
      console.error("Export error:", error);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div ref={calculatorRef} className="max-w-4xl mx-auto px-4 py-8 md:py-12 lg:py-16">
        <header className="text-center mb-8 md:mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-primary/10 rounded-lg">
              <Building2 className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight" data-testid="text-title">
              Otel Değerleme
            </h1>
          </div>
        </header>

        <Card className="mb-6 border-primary/20">
          <CardContent className="p-4 md:p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-chart-2/10 rounded-lg">
                  <Euro className="w-5 h-5 text-chart-2" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Güncel EUR/TRY Kuru</p>
                  {isLoadingExchange ? (
                    <Skeleton className="h-7 w-24 mt-1" />
                  ) : exchangeError ? (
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
                      onClick={() => refetch()}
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
                  value={manualExchangeRate ?? ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    setManualExchangeRate(val ? Number(val) : null);
                  }}
                  className="h-12 text-base"
                  placeholder="Boş = güncel kur"
                  data-testid="input-manual-exchange-rate"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="mb-8">
          <CardHeader className="pb-2">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              Otel Bilgileri
            </h2>
          </CardHeader>
          <CardContent className="p-6 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="roomCount" className="flex items-center gap-2 text-sm font-medium">
                  <Users className="w-4 h-4 text-muted-foreground" />
                  Oda Sayısı
                </Label>
                <Input
                  id="roomCount"
                  type="number"
                  min={1}
                  value={roomCount}
                  onChange={(e) => setRoomCount(Number(e.target.value) || 0)}
                  className="h-12 text-base"
                  placeholder="Örn: 100"
                  data-testid="input-room-count"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="roomPrice" className="flex items-center gap-2 text-sm font-medium">
                  <Euro className="w-4 h-4 text-muted-foreground" />
                  Oda Fiyatı (EUR/gece)
                </Label>
                <Input
                  id="roomPrice"
                  type="number"
                  min={1}
                  value={roomPrice}
                  onChange={(e) => setRoomPrice(Number(e.target.value) || 0)}
                  className="h-12 text-base"
                  placeholder="Örn: 150"
                  data-testid="input-room-price"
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
                  min={180}
                  max={365}
                  value={operationalDays}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (val >= 0 && val <= 365) setOperationalDays(val);
                  }}
                  className="h-12 text-base"
                  placeholder="180 - 365"
                  data-testid="input-operational-days"
                />
                <p className="text-xs text-muted-foreground">Min: 180, Max: 365 gün</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="occupancyRate" className="flex items-center gap-2 text-sm font-medium">
                  <Percent className="w-4 h-4 text-muted-foreground" />
                  Doluluk Oranı (%)
                </Label>
                <Input
                  id="occupancyRate"
                  type="number"
                  min={0}
                  max={100}
                  value={occupancyRate}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (val >= 0 && val <= 100) setOccupancyRate(val);
                  }}
                  className="h-12 text-base"
                  placeholder="0 - 100"
                  data-testid="input-occupancy-rate"
                />
              </div>
            </div>

            <div className="space-y-6 pt-4 border-t">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="flex items-center gap-2 text-sm font-medium">
                    <TrendingUp className="w-4 h-4 text-muted-foreground" />
                    Kar Oranı
                  </Label>
                  <span className="text-2xl font-bold text-primary" data-testid="text-profit-margin">
                    {formatPercent(profitMargin)}
                  </span>
                </div>
                <div className="px-1">
                  <Slider
                    value={[profitMargin]}
                    onValueChange={(value) => setProfitMargin(value[0])}
                    min={0.30}
                    max={0.50}
                    step={0.05}
                    className="py-4"
                    data-testid="slider-profit-margin"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>%30</span>
                    <span>%35</span>
                    <span>%40</span>
                    <span>%45</span>
                    <span>%50</span>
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mb-8">
          <Card className="border-primary/30 bg-gradient-to-br from-primary/5 to-primary/10">
            <CardContent className="p-6 md:p-8 text-center">
              <div className="flex items-center justify-center gap-2 mb-3">
                <Euro className="w-6 h-6 text-primary" />
                <span className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                  EUR Değeri
                </span>
              </div>
              {isValidCalculation ? (
                <p className="text-3xl md:text-4xl lg:text-5xl font-bold text-primary" data-testid="text-result-eur">
                  {formatCurrency(result.eurValue, "EUR")}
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
              {isValidCalculation ? (
                <p className="text-3xl md:text-4xl lg:text-5xl font-bold text-chart-2" data-testid="text-result-try">
                  {formatCurrency(result.tryValue, "TRY")}
                </p>
              ) : (
                <p className="text-2xl md:text-3xl text-muted-foreground">---</p>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="flex justify-center">
          <Button
            onClick={handleExportImage}
            disabled={isExporting}
            size="lg"
            className="gap-2"
            data-testid="button-export-image"
          >
            <Download className="w-5 h-5" />
            {isExporting ? "Dışa Aktarılıyor..." : "Görüntüyü Kaydet"}
          </Button>
        </div>

        <footer className="mt-12 text-center text-sm text-muted-foreground">
          <p>
            Bu hesaplama aracı, otelin potansiyel değerini tahmin etmek için kullanılır.
            Sonuçlar yalnızca bilgilendirme amaçlıdır.
          </p>
        </footer>
      </div>

      <div className="max-w-4xl mx-auto px-4 pb-12">
        <Card className="border-primary/20" data-testid="card-sensitivity-analysis">
          <CardHeader className="pb-4">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <Grid3X3 className="w-5 h-5 text-primary" />
              Duyarlılık Analizi
            </h2>
            <p className="text-sm text-muted-foreground">
              Farklı kar oranı ve indirgeme oranı kombinasyonlarına göre EUR değerleri
            </p>
          </CardHeader>
          <CardContent className="p-4 md:p-6">
            <div className="overflow-x-auto">
              <table className="w-full text-sm" data-testid="table-sensitivity">
                <thead>
                  <tr>
                    <th className="p-2 text-left font-medium text-muted-foreground border-b">
                      <div className="flex items-center gap-1">
                        <span>Kar</span>
                        <span className="text-xs">\</span>
                        <span>İnd.</span>
                      </div>
                    </th>
                    {DISCOUNT_RATES.map(dr => (
                      <th 
                        key={dr} 
                        className={`p-2 text-center font-medium border-b ${
                          Math.abs(dr - discountRate) < 0.001 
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
                  {PROFIT_MARGINS.map((pm, pmIndex) => (
                    <tr key={pm}>
                      <td 
                        className={`p-2 font-medium border-b ${
                          Math.abs(pm - profitMargin) < 0.001 
                            ? "bg-primary/20 text-primary" 
                            : "text-muted-foreground"
                        }`}
                      >
                        %{(pm * 100).toFixed(0)}
                      </td>
                      {DISCOUNT_RATES.map((dr, drIndex) => {
                        const isSelected = Math.abs(pm - profitMargin) < 0.001 && Math.abs(dr - discountRate) < 0.001;
                        const value = sensitivityMatrix[pmIndex][drIndex];
                        return (
                          <td 
                            key={dr} 
                            className={`p-2 text-center border-b transition-colors ${
                              isSelected 
                                ? "bg-primary text-primary-foreground font-bold" 
                                : Math.abs(pm - profitMargin) < 0.001
                                  ? "bg-primary/10"
                                  : Math.abs(dr - discountRate) < 0.001
                                    ? "bg-chart-2/10"
                                    : ""
                            }`}
                            data-testid={isSelected ? "cell-selected" : undefined}
                          >
                            {formatCurrencyCompact(value)}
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
                <span>Seçili Kar Oranı Satırı</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-chart-2/20 rounded" />
                <span>Seçili İndirgeme Oranı Sütunu</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
