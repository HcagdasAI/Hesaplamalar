import { useState, useMemo, useRef } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Fuel, TrendingUp, Building, Store, Plus, Trash2 } from "lucide-react";

import { CalculatorLayout } from "@/components/calculators/calculator-layout";
import { ExportButton } from "@/components/calculators/export-button";

interface FuelType {
  id: string;
  name: string;
  priceWithVat: number;
  profitMargin: number;
  period1: number;
  period2: number;
  period3: number;
}

interface AdditionalIncome {
  id: string;
  name: string;
  dailyRevenue: number;
  profitMargin: number;
}

interface RentalUnit {
  id: string;
  name: string;
  m2: number;
  unitRent: number;
  occupancyRate: number;
}

const DEFAULT_FUELS: FuelType[] = [
  { id: "motorin", name: "MOTORIN", priceWithVat: 55.24, profitMargin: 0.04, period1: 1000000, period2: 1000000, period3: 800000 },
  { id: "kurssunsuz", name: "KURŞUNSUZ", priceWithVat: 53.95, profitMargin: 0.04, period1: 1000000, period2: 1000000, period3: 800000 },
  { id: "lpg", name: "LPG", priceWithVat: 27.21, profitMargin: 0.075, period1: 1000000, period2: 1000000, period3: 800000 },
];

const DEFAULT_ADDITIONAL_INCOME: AdditionalIncome[] = [
  { id: "lokanta", name: "Lokanta", dailyRevenue: 0, profitMargin: 0.30 },
  { id: "market", name: "Market", dailyRevenue: 6100, profitMargin: 0.75 },
  { id: "tekel", name: "Tekel", dailyRevenue: 12000, profitMargin: 0.04 },
  { id: "yikama", name: "Yıkama", dailyRevenue: 2500, profitMargin: 0.90 },
];

const DEFAULT_RENTAL_UNITS: RentalUnit[] = [
  { id: "unite1", name: "Ünite-1", m2: 100, unitRent: 0, occupancyRate: 0.80 },
  { id: "unite2", name: "Ünite-2", m2: 100, unitRent: 0, occupancyRate: 0.80 },
  { id: "unite3", name: "Ünite-3", m2: 100, unitRent: 0, occupancyRate: 0.80 },
];

export default function AkaryakitIstasyonuDegerleme() {
  const calculatorRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);

  const [period1Days, setPeriod1Days] = useState(365);
  const [period2Days, setPeriod2Days] = useState(365);
  const [period3Days, setPeriod3Days] = useState(253);

  const [fuels, setFuels] = useState<FuelType[]>(DEFAULT_FUELS);
  const [additionalIncome, setAdditionalIncome] = useState<AdditionalIncome[]>(DEFAULT_ADDITIONAL_INCOME);
  const [rentalUnits, setRentalUnits] = useState<RentalUnit[]>(DEFAULT_RENTAL_UNITS);
  const [capRate, setCapRate] = useState(0.09);

  const totalPeriodDays = period1Days + period2Days + period3Days;

  // Add new fuel
  const addFuel = () => {
    const newId = `fuel-${Date.now()}`;
    setFuels([...fuels, {
      id: newId,
      name: "YENİ YAKIT",
      priceWithVat: 50,
      profitMargin: 0.04,
      period1: 0,
      period2: 0,
      period3: 0,
    }]);
  };

  // Remove fuel
  const removeFuel = (id: string) => {
    if (fuels.length > 1) {
      setFuels(fuels.filter(f => f.id !== id));
    }
  };

  // Update fuel
  const updateFuel = (id: string, field: keyof FuelType, value: string | number) => {
    setFuels(fuels.map(f => f.id === id ? { ...f, [field]: value } : f));
  };

  // Calculate fuel data
  const fuelCalculations = useMemo(() => {
    return fuels.map((fuel) => {
      const totalLiters = fuel.period1 + fuel.period2 + fuel.period3;
      const avgDailySales = totalPeriodDays > 0 ? totalLiters / totalPeriodDays : 0;
      const priceWithoutVat = fuel.priceWithVat / 1.20;
      const annualRevenue = avgDailySales * 365 * priceWithoutVat;
      const annualProfit = annualRevenue * fuel.profitMargin;
      return { ...fuel, avgDailySales, priceWithoutVat, annualRevenue, annualProfit };
    });
  }, [fuels, totalPeriodDays]);

  const totalFuelRevenue = fuelCalculations.reduce((sum, f) => sum + f.annualRevenue, 0);
  const totalFuelProfit = fuelCalculations.reduce((sum, f) => sum + f.annualProfit, 0);

  // Additional income calculations
  const additionalCalculations = useMemo(() => {
    return additionalIncome.map((item) => {
      const annualRevenue = item.dailyRevenue * 365;
      const annualProfit = annualRevenue * item.profitMargin;
      return { ...item, annualRevenue, annualProfit };
    });
  }, [additionalIncome]);

  const totalAdditionalRevenue = additionalCalculations.reduce((sum, i) => sum + i.annualRevenue, 0);
  const totalAdditionalProfit = additionalCalculations.reduce((sum, i) => sum + i.annualProfit, 0);

  // Rental calculations
  const rentalCalculations = useMemo(() => {
    return rentalUnits.map((unit) => {
      const monthlyRent = unit.m2 * unit.unitRent;
      const annualRent = monthlyRent * 12 * unit.occupancyRate;
      return { ...unit, monthlyRent, annualRent };
    });
  }, [rentalUnits]);

  const totalRentalIncome = rentalCalculations.reduce((sum, u) => sum + u.annualRent, 0);

  const totalAnnualNetIncome = totalFuelProfit + totalAdditionalProfit + totalRentalIncome;
  const capitalValue = capRate > 0 ? totalAnnualNetIncome / capRate : 0;

  const updateAdditionalIncome = (id: string, field: keyof AdditionalIncome, value: number) => {
    setAdditionalIncome(prev => prev.map(i => i.id === id ? { ...i, [field]: value } : i));
  };

  const updateRentalUnit = (id: string, field: keyof RentalUnit, value: number) => {
    setRentalUnits(prev => prev.map(u => u.id === id ? { ...u, [field]: value } : u));
  };

  const formatNumber = (num: number) => new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 }).format(num);
  const formatDecimal = (num: number) => new Intl.NumberFormat("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(num);

  return (
    <CalculatorLayout>
      <div ref={calculatorRef} className="pb-6">
        <header className="text-center mb-6">
          <div className="flex items-center justify-center gap-3 mb-2">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Fuel className="w-6 h-6 text-primary" />
            </div>
            <h1 className="text-xl md:text-2xl font-bold tracking-tight" data-testid="text-title">
              GELİR YÖNTEMİ TABLOSU
            </h1>
          </div>
          <p className="text-xs text-muted-foreground">Otomasyon Kayıtları Dikkate Alınarak Hazırlanmıştır</p>
        </header>

        {/* Period Days */}
        <Card className="mb-4">
          <CardContent className="p-4">
            <div className="flex flex-wrap items-center gap-4">
              <span className="text-sm font-medium">Dönem Günleri:</span>
              <div className="flex items-center gap-2">
                <Label className="text-xs">1. Dönem</Label>
                <Input type="number" value={period1Days} onChange={(e) => setPeriod1Days(Number(e.target.value))} className="w-16 h-8 text-sm" data-testid="input-period1-days" />
              </div>
              <div className="flex items-center gap-2">
                <Label className="text-xs">2. Dönem</Label>
                <Input type="number" value={period2Days} onChange={(e) => setPeriod2Days(Number(e.target.value))} className="w-16 h-8 text-sm" data-testid="input-period2-days" />
              </div>
              <div className="flex items-center gap-2">
                <Label className="text-xs">3. Dönem</Label>
                <Input type="number" value={period3Days} onChange={(e) => setPeriod3Days(Number(e.target.value))} className="w-16 h-8 text-sm" data-testid="input-period3-days" />
              </div>
              <span className="text-xs text-muted-foreground">Toplam: {totalPeriodDays} gün</span>
            </div>
          </CardContent>
        </Card>

        {/* Fuel Sales - Vertical Cards */}
        <Card className="mb-4">
          <CardHeader className="pb-2 flex flex-row items-center justify-between gap-2">
            <h2 className="text-base font-semibold flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary" />
              Yakıt Satışları
            </h2>
            <Button size="sm" variant="outline" onClick={addFuel} className="gap-1" data-testid="button-add-fuel">
              <Plus className="w-4 h-4" /> Yakıt Ekle
            </Button>
          </CardHeader>
          <CardContent className="p-4 space-y-3">
            {fuelCalculations.map((fuel, index) => (
              <div key={fuel.id} className="p-3 border rounded-md bg-muted/30">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <Input
                    value={fuel.name}
                    onChange={(e) => updateFuel(fuel.id, "name", e.target.value)}
                    className="h-8 w-32 font-semibold text-sm"
                    data-testid={`input-fuel-name-${index}`}
                  />
                  {fuels.length > 1 && (
                    <Button size="icon" variant="ghost" onClick={() => removeFuel(fuel.id)} className="h-8 w-8" data-testid={`button-remove-fuel-${index}`}>
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  )}
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                  <div>
                    <Label className="text-xs text-muted-foreground">Fiyat (KDV dahil)</Label>
                    <Input type="number" step="0.01" value={fuel.priceWithVat} onChange={(e) => updateFuel(fuel.id, "priceWithVat", Number(e.target.value))} className="h-8 text-sm" data-testid={`input-fuel-price-${index}`} />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">1. Dönem (Lt)</Label>
                    <Input type="number" value={fuel.period1} onChange={(e) => updateFuel(fuel.id, "period1", Number(e.target.value))} className="h-8 text-sm" data-testid={`input-fuel-p1-${index}`} />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">2. Dönem (Lt)</Label>
                    <Input type="number" value={fuel.period2} onChange={(e) => updateFuel(fuel.id, "period2", Number(e.target.value))} className="h-8 text-sm" data-testid={`input-fuel-p2-${index}`} />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">3. Dönem (Lt)</Label>
                    <Input type="number" value={fuel.period3} onChange={(e) => updateFuel(fuel.id, "period3", Number(e.target.value))} className="h-8 text-sm" data-testid={`input-fuel-p3-${index}`} />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Kar Oranı (%)</Label>
                    <Input type="number" step="0.5" value={(fuel.profitMargin * 100).toFixed(1)} onChange={(e) => updateFuel(fuel.id, "profitMargin", Number(e.target.value) / 100)} className="h-8 text-sm" data-testid={`input-fuel-margin-${index}`} />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Ort. Günlük</Label>
                    <div className="h-8 flex items-center text-sm font-medium" data-testid={`text-fuel-daily-${index}`}>{formatNumber(fuel.avgDailySales)} Lt</div>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Yıllık Ciro</Label>
                    <div className="h-8 flex items-center text-sm" data-testid={`text-fuel-revenue-${index}`}>{formatNumber(fuel.annualRevenue)} TL</div>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Yıllık Kar</Label>
                    <div className="h-8 flex items-center text-sm font-semibold text-primary" data-testid={`text-fuel-profit-${index}`}>{formatNumber(fuel.annualProfit)} TL</div>
                  </div>
                </div>
              </div>
            ))}
            <div className="flex justify-between pt-2 border-t font-semibold text-sm">
              <span>Yakıt Toplam</span>
              <div className="flex gap-6">
                <span data-testid="text-total-fuel-revenue">Ciro: {formatNumber(totalFuelRevenue)} TL</span>
                <span className="text-primary" data-testid="text-total-fuel-profit">Kar: {formatNumber(totalFuelProfit)} TL</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Additional Income - Compact Grid */}
        <Card className="mb-4">
          <CardHeader className="pb-2">
            <h2 className="text-base font-semibold flex items-center gap-2">
              <Store className="w-4 h-4 text-primary" />
              Market, Lokanta vb. Satışları
            </h2>
          </CardHeader>
          <CardContent className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {additionalCalculations.map((item) => (
                <div key={item.id} className="flex items-center gap-2 p-2 border rounded-md bg-muted/30">
                  <span className="w-16 text-sm font-medium">{item.name}</span>
                  <div className="flex-1 flex items-center gap-2">
                    <Input type="number" value={item.dailyRevenue} onChange={(e) => updateAdditionalIncome(item.id, "dailyRevenue", Number(e.target.value))} className="h-8 w-24 text-sm" placeholder="Günlük" data-testid={`input-${item.id}-daily`} />
                    <span className="text-xs text-muted-foreground">×</span>
                    <Input type="number" value={(item.profitMargin * 100).toFixed(0)} onChange={(e) => updateAdditionalIncome(item.id, "profitMargin", Number(e.target.value) / 100)} className="h-8 w-14 text-sm" data-testid={`input-${item.id}-margin`} />
                    <span className="text-xs">%</span>
                  </div>
                  <span className="text-sm font-medium text-primary w-24 text-right" data-testid={`text-${item.id}-profit`}>{formatNumber(item.annualProfit)}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between pt-3 mt-3 border-t font-semibold text-sm">
              <span>Diğer Gelirler Toplam</span>
              <span className="text-primary" data-testid="text-total-additional-profit">{formatNumber(totalAdditionalProfit)} TL</span>
            </div>
          </CardContent>
        </Card>

        {/* Rental Income - Compact */}
        <Card className="mb-4">
          <CardHeader className="pb-2">
            <h2 className="text-base font-semibold flex items-center gap-2">
              <Building className="w-4 h-4 text-primary" />
              Kira Geliri
            </h2>
          </CardHeader>
          <CardContent className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {rentalCalculations.map((unit) => (
                <div key={unit.id} className="p-2 border rounded-md bg-muted/30">
                  <div className="text-sm font-medium mb-2">{unit.name}</div>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <Label className="text-muted-foreground">M²</Label>
                      <Input type="number" value={unit.m2} onChange={(e) => updateRentalUnit(unit.id, "m2", Number(e.target.value))} className="h-7 text-sm" data-testid={`input-${unit.id}-m2`} />
                    </div>
                    <div>
                      <Label className="text-muted-foreground">TL/m²</Label>
                      <Input type="number" value={unit.unitRent} onChange={(e) => updateRentalUnit(unit.id, "unitRent", Number(e.target.value))} className="h-7 text-sm" data-testid={`input-${unit.id}-rent`} />
                    </div>
                    <div>
                      <Label className="text-muted-foreground">Doluluk %</Label>
                      <Input type="number" value={(unit.occupancyRate * 100).toFixed(0)} onChange={(e) => updateRentalUnit(unit.id, "occupancyRate", Number(e.target.value) / 100)} className="h-7 text-sm" data-testid={`input-${unit.id}-occ`} />
                    </div>
                  </div>
                  <div className="text-right mt-2 text-sm font-medium text-primary" data-testid={`text-${unit.id}-annual`}>{formatNumber(unit.annualRent)} TL/yıl</div>
                </div>
              ))}
            </div>
            <div className="flex justify-between pt-3 mt-3 border-t font-semibold text-sm">
              <span>Kira Toplam</span>
              <span className="text-primary" data-testid="text-total-rental">{formatNumber(totalRentalIncome)} TL</span>
            </div>
          </CardContent>
        </Card>

        {/* Final Valuation */}
        <Card className="border-2 border-primary/30 bg-primary/5">
          <CardHeader className="pb-2">
            <h2 className="text-base font-semibold">Gelirin Sermayeye Dönüştürülmesi</h2>
          </CardHeader>
          <CardContent className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
              <div>
                <Label className="text-xs text-muted-foreground">Yıllık Net Gelir</Label>
                <div className="text-xl font-bold" data-testid="text-total-annual-income">{formatNumber(totalAnnualNetIncome)} TL</div>
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Kapitalizasyon Oranı</Label>
                <div className="flex items-center gap-1">
                  <span className="text-xl font-bold">%</span>
                  <Input type="number" step="0.5" value={(capRate * 100).toFixed(1)} onChange={(e) => setCapRate(Number(e.target.value) / 100)} className="w-20 h-10 text-xl font-bold" data-testid="input-cap-rate" />
                </div>
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">SERMAYE</Label>
                <div className="text-2xl font-bold text-primary" data-testid="text-capital-value">{formatNumber(Math.round(capitalValue / 1000000) * 1000000)} TL</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <footer className="mt-4 text-center text-xs text-muted-foreground">
          <p>Lokanta, market ve tekel satışları mizan verileri dikkate alınarak hesaplamalara dahil edilmiştir.</p>
        </footer>
      </div>

      <div className="flex justify-center mb-6">
        <ExportButton targetRef={calculatorRef} fileName="akaryakit-istasyonu-degerleme" isExporting={isExporting} setIsExporting={setIsExporting} />
      </div>
    </CalculatorLayout>
  );
}
