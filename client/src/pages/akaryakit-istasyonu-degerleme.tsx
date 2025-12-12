import { useState, useMemo, useRef } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Fuel, TrendingUp, Building, Store, Droplets } from "lucide-react";

import { CalculatorLayout } from "@/components/calculators/calculator-layout";
import { ExportButton } from "@/components/calculators/export-button";
import { formatCurrency } from "@/lib/valuation-utils";

interface FuelType {
  id: string;
  name: string;
  priceWithVat: number;
  profitMargin: number;
}

interface FuelPeriodSales {
  fuelId: string;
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

const DEFAULT_FUEL_TYPES: FuelType[] = [
  { id: "motorin", name: "MOTORIN", priceWithVat: 55.24, profitMargin: 0.04 },
  { id: "kurssunsuz", name: "KURŞUNSUZ", priceWithVat: 53.95, profitMargin: 0.04 },
  { id: "lpg", name: "LPG", priceWithVat: 27.21, profitMargin: 0.075 },
];

const DEFAULT_FUEL_SALES: FuelPeriodSales[] = [
  { fuelId: "motorin", period1: 1000000, period2: 1000000, period3: 800000 },
  { fuelId: "kurssunsuz", period1: 1000000, period2: 1000000, period3: 800000 },
  { fuelId: "lpg", period1: 1000000, period2: 1000000, period3: 800000 },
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

  // Period days
  const [period1Days, setPeriod1Days] = useState(365);
  const [period2Days, setPeriod2Days] = useState(365);
  const [period3Days, setPeriod3Days] = useState(253);

  // Fuel types and their prices
  const [fuelTypes, setFuelTypes] = useState<FuelType[]>(DEFAULT_FUEL_TYPES);
  const [fuelSales, setFuelSales] = useState<FuelPeriodSales[]>(DEFAULT_FUEL_SALES);

  // Additional income
  const [additionalIncome, setAdditionalIncome] = useState<AdditionalIncome[]>(DEFAULT_ADDITIONAL_INCOME);

  // Rental units
  const [rentalUnits, setRentalUnits] = useState<RentalUnit[]>(DEFAULT_RENTAL_UNITS);

  // Capitalization rate
  const [capRate, setCapRate] = useState(0.09);

  const totalPeriodDays = period1Days + period2Days + period3Days;

  // Calculate fuel revenues
  const fuelCalculations = useMemo(() => {
    return fuelTypes.map((fuel) => {
      const sales = fuelSales.find((s) => s.fuelId === fuel.id);
      if (!sales) return null;

      const totalLiters = sales.period1 + sales.period2 + sales.period3;
      const avgDailySales = totalPeriodDays > 0 ? totalLiters / totalPeriodDays : 0;
      
      // Remove 20% VAT from price
      const priceWithoutVat = fuel.priceWithVat / 1.20;
      
      const annualRevenue = avgDailySales * 365 * priceWithoutVat;
      const annualProfit = annualRevenue * fuel.profitMargin;

      return {
        fuelId: fuel.id,
        name: fuel.name,
        avgDailySales: Math.round(avgDailySales),
        priceWithoutVat,
        annualRevenue,
        profitMargin: fuel.profitMargin,
        annualProfit,
      };
    }).filter(Boolean);
  }, [fuelTypes, fuelSales, totalPeriodDays]);

  const totalFuelRevenue = fuelCalculations.reduce((sum, f) => sum + (f?.annualRevenue || 0), 0);
  const totalFuelProfit = fuelCalculations.reduce((sum, f) => sum + (f?.annualProfit || 0), 0);

  // Calculate additional income
  const additionalCalculations = useMemo(() => {
    return additionalIncome.map((item) => {
      const annualRevenue = item.dailyRevenue * 365;
      const annualProfit = annualRevenue * item.profitMargin;
      return {
        ...item,
        annualRevenue,
        annualProfit,
      };
    });
  }, [additionalIncome]);

  const totalAdditionalRevenue = additionalCalculations.reduce((sum, i) => sum + i.annualRevenue, 0);
  const totalAdditionalProfit = additionalCalculations.reduce((sum, i) => sum + i.annualProfit, 0);

  // Calculate rental income
  const rentalCalculations = useMemo(() => {
    return rentalUnits.map((unit) => {
      const monthlyRent = unit.m2 * unit.unitRent;
      const annualRent = monthlyRent * 12 * unit.occupancyRate;
      return {
        ...unit,
        monthlyRent,
        annualRent,
      };
    });
  }, [rentalUnits]);

  const totalRentalIncome = rentalCalculations.reduce((sum, u) => sum + u.annualRent, 0);

  // Total calculations
  const totalAnnualNetIncome = totalFuelProfit + totalAdditionalProfit + totalRentalIncome;
  const capitalValue = capRate > 0 ? totalAnnualNetIncome / capRate : 0;

  // Helper functions for updating state
  const updateFuelType = (id: string, field: keyof FuelType, value: number) => {
    setFuelTypes((prev) =>
      prev.map((f) => (f.id === id ? { ...f, [field]: value } : f))
    );
  };

  const updateFuelSales = (fuelId: string, period: keyof FuelPeriodSales, value: number) => {
    setFuelSales((prev) =>
      prev.map((s) => (s.fuelId === fuelId ? { ...s, [period]: value } : s))
    );
  };

  const updateAdditionalIncome = (id: string, field: keyof AdditionalIncome, value: number) => {
    setAdditionalIncome((prev) =>
      prev.map((i) => (i.id === id ? { ...i, [field]: value } : i))
    );
  };

  const updateRentalUnit = (id: string, field: keyof RentalUnit, value: number) => {
    setRentalUnits((prev) =>
      prev.map((u) => (u.id === id ? { ...u, [field]: value } : u))
    );
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat("tr-TR", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(num);
  };

  const formatPercent = (num: number) => {
    return `%${(num * 100).toFixed(1).replace(".", ",")}`;
  };

  const formatDecimal = (num: number) => {
    return new Intl.NumberFormat("tr-TR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(num);
  };

  return (
    <CalculatorLayout>
      <div ref={calculatorRef} className="pb-8">
        <header className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-2">
            <div className="p-3 bg-primary/10 rounded-lg">
              <Fuel className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight" data-testid="text-title">
              GELİR YÖNTEMİ TABLOSU
            </h1>
          </div>
          <p className="text-sm text-muted-foreground">
            Otomasyon Kayıtları Dikkate Alınarak Hazırlanmıştır
          </p>
        </header>

        {/* Fuel Prices Card - Left sidebar style */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-6">
          <Card className="lg:col-span-1">
            <CardHeader className="pb-2">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Droplets className="w-5 h-5 text-primary" />
                Yakıt Türü
              </h2>
              <p className="text-xs text-muted-foreground">Lt/birim değeri (KDV dahil)</p>
            </CardHeader>
            <CardContent className="space-y-3">
              {fuelTypes.map((fuel) => (
                <div key={fuel.id} className="flex items-center justify-between gap-2">
                  <Label className="text-sm font-medium w-24">{fuel.name}</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={fuel.priceWithVat}
                    onChange={(e) => updateFuelType(fuel.id, "priceWithVat", Number(e.target.value))}
                    className="w-24 h-9 text-right"
                    data-testid={`input-fuel-price-${fuel.id}`}
                  />
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Main Sales Table */}
          <Card className="lg:col-span-3">
            <CardHeader className="pb-2">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                Yakıt Satışları
              </h2>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="text-left p-2 font-medium">Satış Türü</th>
                      <th className="text-right p-2 font-medium">1. Dönem (Lt)</th>
                      <th className="text-right p-2 font-medium">2. Dönem (Lt)</th>
                      <th className="text-right p-2 font-medium">3. Dönem (Lt)</th>
                      <th className="text-right p-2 font-medium">Ort. Günlük (Lt)</th>
                      <th className="text-right p-2 font-medium">Birim Fiyat</th>
                      <th className="text-right p-2 font-medium">Yıllık Ciro</th>
                      <th className="text-right p-2 font-medium">Kar %</th>
                      <th className="text-right p-2 font-medium">Yıllık Net Kar</th>
                    </tr>
                    <tr className="border-b bg-muted/30">
                      <td className="p-2 text-muted-foreground">Gün (Otomasyon)</td>
                      <td className="p-2">
                        <Input
                          type="number"
                          value={period1Days}
                          onChange={(e) => setPeriod1Days(Number(e.target.value))}
                          className="w-20 h-8 text-right ml-auto"
                          data-testid="input-period1-days"
                        />
                      </td>
                      <td className="p-2">
                        <Input
                          type="number"
                          value={period2Days}
                          onChange={(e) => setPeriod2Days(Number(e.target.value))}
                          className="w-20 h-8 text-right ml-auto"
                          data-testid="input-period2-days"
                        />
                      </td>
                      <td className="p-2">
                        <Input
                          type="number"
                          value={period3Days}
                          onChange={(e) => setPeriod3Days(Number(e.target.value))}
                          className="w-20 h-8 text-right ml-auto"
                          data-testid="input-period3-days"
                        />
                      </td>
                      <td colSpan={5}></td>
                    </tr>
                  </thead>
                  <tbody>
                    {fuelTypes.map((fuel) => {
                      const sales = fuelSales.find((s) => s.fuelId === fuel.id);
                      const calc = fuelCalculations.find((c) => c?.fuelId === fuel.id);
                      return (
                        <tr key={fuel.id} className="border-b">
                          <td className="p-2 font-medium">{fuel.name}</td>
                          <td className="p-2">
                            <Input
                              type="number"
                              value={sales?.period1 || 0}
                              onChange={(e) => updateFuelSales(fuel.id, "period1", Number(e.target.value))}
                              className="w-28 h-8 text-right ml-auto"
                              data-testid={`input-${fuel.id}-period1`}
                            />
                          </td>
                          <td className="p-2">
                            <Input
                              type="number"
                              value={sales?.period2 || 0}
                              onChange={(e) => updateFuelSales(fuel.id, "period2", Number(e.target.value))}
                              className="w-28 h-8 text-right ml-auto"
                              data-testid={`input-${fuel.id}-period2`}
                            />
                          </td>
                          <td className="p-2">
                            <Input
                              type="number"
                              value={sales?.period3 || 0}
                              onChange={(e) => updateFuelSales(fuel.id, "period3", Number(e.target.value))}
                              className="w-28 h-8 text-right ml-auto"
                              data-testid={`input-${fuel.id}-period3`}
                            />
                          </td>
                          <td className="p-2 text-right font-medium" data-testid={`text-${fuel.id}-daily-avg`}>
                            {formatNumber(calc?.avgDailySales || 0)}
                          </td>
                          <td className="p-2 text-right" data-testid={`text-${fuel.id}-unit-price`}>
                            {formatDecimal(calc?.priceWithoutVat || 0)}
                          </td>
                          <td className="p-2 text-right" data-testid={`text-${fuel.id}-annual-revenue`}>
                            {formatNumber(calc?.annualRevenue || 0)}
                          </td>
                          <td className="p-2">
                            <Input
                              type="number"
                              step="0.5"
                              value={(fuel.profitMargin * 100).toFixed(1)}
                              onChange={(e) => updateFuelType(fuel.id, "profitMargin", Number(e.target.value) / 100)}
                              className="w-16 h-8 text-right ml-auto"
                              data-testid={`input-${fuel.id}-profit-margin`}
                            />
                          </td>
                          <td className="p-2 text-right font-medium text-primary" data-testid={`text-${fuel.id}-annual-profit`}>
                            {formatNumber(calc?.annualProfit || 0)}
                          </td>
                        </tr>
                      );
                    })}
                    <tr className="bg-primary/10 font-bold">
                      <td colSpan={6} className="p-2 text-right">Yakıt Satışları Toplamı:</td>
                      <td className="p-2 text-right" data-testid="text-total-fuel-revenue">
                        {formatNumber(totalFuelRevenue)}
                      </td>
                      <td></td>
                      <td className="p-2 text-right text-primary" data-testid="text-total-fuel-profit">
                        {formatNumber(totalFuelProfit)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Additional Income */}
        <Card className="mb-6">
          <CardHeader className="pb-2">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Store className="w-5 h-5 text-primary" />
              Market, Lokanta vb. Satışları
            </h2>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="text-left p-2 font-medium">Gelir Türü</th>
                    <th className="text-right p-2 font-medium">Günlük Ciro</th>
                    <th className="text-right p-2 font-medium">Yıllık Ciro</th>
                    <th className="text-right p-2 font-medium">Kar %</th>
                    <th className="text-right p-2 font-medium">Yıllık Net Kar</th>
                  </tr>
                </thead>
                <tbody>
                  {additionalCalculations.map((item) => (
                    <tr key={item.id} className="border-b">
                      <td className="p-2 font-medium">{item.name}</td>
                      <td className="p-2">
                        <Input
                          type="number"
                          value={item.dailyRevenue}
                          onChange={(e) => updateAdditionalIncome(item.id, "dailyRevenue", Number(e.target.value))}
                          className="w-28 h-8 text-right ml-auto"
                          data-testid={`input-${item.id}-daily`}
                        />
                      </td>
                      <td className="p-2 text-right" data-testid={`text-${item.id}-annual-revenue`}>
                        {formatNumber(item.annualRevenue)}
                      </td>
                      <td className="p-2">
                        <Input
                          type="number"
                          step="1"
                          value={(item.profitMargin * 100).toFixed(0)}
                          onChange={(e) => updateAdditionalIncome(item.id, "profitMargin", Number(e.target.value) / 100)}
                          className="w-16 h-8 text-right ml-auto"
                          data-testid={`input-${item.id}-profit-margin`}
                        />
                      </td>
                      <td className="p-2 text-right font-medium text-primary" data-testid={`text-${item.id}-annual-profit`}>
                        {formatNumber(item.annualProfit)}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-primary/10 font-bold">
                    <td colSpan={2} className="p-2 text-right">Toplam:</td>
                    <td className="p-2 text-right" data-testid="text-total-additional-revenue">
                      {formatNumber(totalAdditionalRevenue)}
                    </td>
                    <td></td>
                    <td className="p-2 text-right text-primary" data-testid="text-total-additional-profit">
                      {formatNumber(totalAdditionalProfit)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Rental Income */}
        <Card className="mb-6">
          <CardHeader className="pb-2">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Building className="w-5 h-5 text-primary" />
              Kira Geliri
            </h2>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="text-left p-2 font-medium">Ünite</th>
                    <th className="text-right p-2 font-medium">M²</th>
                    <th className="text-right p-2 font-medium">Birim Kira (TL/m²)</th>
                    <th className="text-right p-2 font-medium">Aylık Kira</th>
                    <th className="text-right p-2 font-medium">Doluluk %</th>
                    <th className="text-right p-2 font-medium">Yıllık Gelir</th>
                  </tr>
                </thead>
                <tbody>
                  {rentalCalculations.map((unit) => (
                    <tr key={unit.id} className="border-b">
                      <td className="p-2 font-medium">{unit.name}</td>
                      <td className="p-2">
                        <Input
                          type="number"
                          value={unit.m2}
                          onChange={(e) => updateRentalUnit(unit.id, "m2", Number(e.target.value))}
                          className="w-20 h-8 text-right ml-auto"
                          data-testid={`input-${unit.id}-m2`}
                        />
                      </td>
                      <td className="p-2">
                        <Input
                          type="number"
                          value={unit.unitRent}
                          onChange={(e) => updateRentalUnit(unit.id, "unitRent", Number(e.target.value))}
                          className="w-24 h-8 text-right ml-auto"
                          data-testid={`input-${unit.id}-rent`}
                        />
                      </td>
                      <td className="p-2 text-right" data-testid={`text-${unit.id}-monthly`}>
                        {formatNumber(unit.monthlyRent)}
                      </td>
                      <td className="p-2">
                        <Input
                          type="number"
                          step="5"
                          value={(unit.occupancyRate * 100).toFixed(0)}
                          onChange={(e) => updateRentalUnit(unit.id, "occupancyRate", Number(e.target.value) / 100)}
                          className="w-16 h-8 text-right ml-auto"
                          data-testid={`input-${unit.id}-occupancy`}
                        />
                      </td>
                      <td className="p-2 text-right font-medium text-primary" data-testid={`text-${unit.id}-annual`}>
                        {formatNumber(unit.annualRent)}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-primary/10 font-bold">
                    <td colSpan={5} className="p-2 text-right">Kira Geliri Toplamı:</td>
                    <td className="p-2 text-right text-primary" data-testid="text-total-rental">
                      {formatNumber(totalRentalIncome)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Final Valuation */}
        <Card className="border-2 border-primary/30 bg-primary/5">
          <CardHeader className="pb-2">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              Gelirin Sermayeye Dönüştürülmesi
            </h2>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <Label className="text-sm text-muted-foreground">Yıllık Ort. Net Gelir</Label>
                <div className="text-2xl font-bold" data-testid="text-total-annual-income">
                  {formatNumber(totalAnnualNetIncome)} TL
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-sm text-muted-foreground">Kapitalizasyon Oranı</Label>
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-bold">%</span>
                  <Input
                    type="number"
                    step="0.5"
                    value={(capRate * 100).toFixed(1)}
                    onChange={(e) => setCapRate(Number(e.target.value) / 100)}
                    className="w-24 h-12 text-2xl font-bold text-center"
                    data-testid="input-cap-rate"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-sm text-muted-foreground">SERMAYE (Değer)</Label>
                <div className="text-3xl font-bold text-primary" data-testid="text-capital-value">
                  {formatNumber(Math.round(capitalValue / 1000000) * 1000000)} TL
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <footer className="mt-8 text-center text-xs text-muted-foreground">
          <p>
            Lokanta, market ve tekel satışları mizan verileri dikkate alınarak hesaplamalara dahil edilmiştir.
            Otomasyon satışları tarihleri arasına ait toplam 365 günlük satış bilgilerini içermektedir.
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
    </CalculatorLayout>
  );
}
