import { useState, useMemo, useRef, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Fuel, Plus, Trash2, TrendingUp, Store, Building, Calculator, ChevronDown, FileText, RotateCcw } from "lucide-react";

import { CalculatorLayout } from "@/components/calculators/calculator-layout";
import { ExportButton } from "@/components/calculators/export-button";

const OTV_RATES: Record<string, number> = {
  "KURŞUNSUZ": 11.80,
  "KURSSUNSUZ": 11.80,
  "BENZİN": 11.80,
  "BENZIN": 11.80,
  "95 OKTAN": 11.80,
  "MOTORIN": 10.90,
  "MOTORİN": 10.90,
  "DIZEL": 10.90,
  "DİZEL": 10.90,
  "LPG": 9.20,
  "OTOGAZ": 9.20,
};

const getOtvRate = (fuelName: string): number => {
  const upperName = fuelName.toUpperCase().trim();
  for (const [key, rate] of Object.entries(OTV_RATES)) {
    if (upperName.includes(key)) {
      return rate;
    }
  }
  return 0;
};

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
  { id: "motorin", name: "MOTORIN", priceWithVat: 55.24, profitMargin: 4, period1: 1000000, period2: 1000000, period3: 800000 },
  { id: "kurssunsuz", name: "KURŞUNSUZ", priceWithVat: 53.95, profitMargin: 4, period1: 1000000, period2: 1000000, period3: 800000 },
  { id: "lpg", name: "LPG", priceWithVat: 27.21, profitMargin: 7.5, period1: 1000000, period2: 1000000, period3: 800000 },
];

const DEFAULT_ADDITIONAL_INCOME: AdditionalIncome[] = [
  { id: "lokanta", name: "Lokanta", dailyRevenue: 0, profitMargin: 30 },
  { id: "market", name: "Market", dailyRevenue: 6100, profitMargin: 75 },
  { id: "tekel", name: "Tekel", dailyRevenue: 12000, profitMargin: 4 },
  { id: "yikama", name: "Yıkama", dailyRevenue: 2500, profitMargin: 90 },
];

const DEFAULT_RENTAL_UNITS: RentalUnit[] = [
  { id: "unite1", name: "Ünite-1", m2: 100, unitRent: 0, occupancyRate: 80 },
  { id: "unite2", name: "Ünite-2", m2: 100, unitRent: 0, occupancyRate: 80 },
  { id: "unite3", name: "Ünite-3", m2: 100, unitRent: 0, occupancyRate: 80 },
];

const clamp = (val: number, min: number, max: number) => Math.min(Math.max(val, min), max);

export default function AkaryakitIstasyonuDegerleme() {
  const calculatorRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);

  const [period1Days, setPeriod1Days] = useState(365);
  const [period2Days, setPeriod2Days] = useState(365);
  const [period3Days, setPeriod3Days] = useState(253);

  const [fuels, setFuels] = useState<FuelType[]>(DEFAULT_FUELS);
  const [additionalIncome, setAdditionalIncome] = useState<AdditionalIncome[]>(DEFAULT_ADDITIONAL_INCOME);
  const [rentalUnits, setRentalUnits] = useState<RentalUnit[]>(DEFAULT_RENTAL_UNITS);
  const [capRate, setCapRate] = useState(9);
  const [additionalOpen, setAdditionalOpen] = useState(true);
  const [rentalOpen, setRentalOpen] = useState(true);
  const [otvTableOpen, setOtvTableOpen] = useState(true);
  const [calculateWithoutOtv, setCalculateWithoutOtv] = useState(false);

  const totalPeriodDays = period1Days + period2Days + period3Days;

  useEffect(() => {
    document.title = "Akaryakıt İstasyonu Değerleme";
  }, []);

  const clearAll = () => {
    setPeriod1Days(0);
    setPeriod2Days(0);
    setPeriod3Days(0);
    setFuels([{ id: "fuel-1", name: "", priceWithVat: 0, profitMargin: 0, period1: 0, period2: 0, period3: 0 }]);
    setAdditionalIncome([{ id: "add-1", name: "", dailyRevenue: 0, profitMargin: 0 }]);
    setRentalUnits([{ id: "unit-1", name: "", m2: 0, unitRent: 0, occupancyRate: 0 }]);
    setCapRate(0);
    setCalculateWithoutOtv(false);
  };

  const addFuel = () => {
    const newId = `fuel-${Date.now()}`;
    setFuels([...fuels, {
      id: newId,
      name: "YENİ YAKIT",
      priceWithVat: 50,
      profitMargin: 4,
      period1: 0,
      period2: 0,
      period3: 0,
    }]);
  };

  const removeFuel = (id: string) => {
    if (fuels.length > 1) {
      setFuels(fuels.filter(f => f.id !== id));
    }
  };

  const updateFuel = (id: string, field: keyof FuelType, value: string | number) => {
    setFuels(fuels.map(f => f.id === id ? { ...f, [field]: value } : f));
  };

  const fuelCalculations = useMemo(() => {
    return fuels.map((fuel) => {
      const totalLiters = fuel.period1 + fuel.period2 + fuel.period3;
      const avgDailySales = totalPeriodDays > 0 ? totalLiters / totalPeriodDays : 0;
      
      let priceWithoutVat = fuel.priceWithVat / 1.20;
      const otvRate = getOtvRate(fuel.name);
      let priceForCalculation = priceWithoutVat;
      
      if (calculateWithoutOtv && otvRate > 0) {
        priceForCalculation = priceWithoutVat - otvRate;
      }
      
      const annualRevenue = avgDailySales * 365 * priceForCalculation;
      const annualProfit = annualRevenue * (fuel.profitMargin / 100);
      return { ...fuel, avgDailySales, priceWithoutVat, priceForCalculation, otvRate, annualRevenue, annualProfit };
    });
  }, [fuels, totalPeriodDays, calculateWithoutOtv]);

  const totalFuelProfit = fuelCalculations.reduce((sum, f) => sum + f.annualProfit, 0);

  const additionalCalculations = useMemo(() => {
    return additionalIncome.map((item) => {
      const annualRevenue = item.dailyRevenue * 365;
      const annualProfit = annualRevenue * (item.profitMargin / 100);
      return { ...item, annualRevenue, annualProfit };
    });
  }, [additionalIncome]);

  const totalAdditionalProfit = additionalCalculations.reduce((sum, i) => sum + i.annualProfit, 0);

  const rentalCalculations = useMemo(() => {
    return rentalUnits.map((unit) => {
      const monthlyRent = unit.m2 * unit.unitRent;
      const annualRent = monthlyRent * 12 * (unit.occupancyRate / 100);
      return { ...unit, monthlyRent, annualRent };
    });
  }, [rentalUnits]);

  const totalRentalIncome = rentalCalculations.reduce((sum, u) => sum + u.annualRent, 0);

  const totalAnnualNetIncome = totalFuelProfit + totalAdditionalProfit + totalRentalIncome;
  const capitalValue = capRate > 0 ? totalAnnualNetIncome / (capRate / 100) : 0;

  const updateAdditionalIncome = (id: string, field: keyof AdditionalIncome, value: string | number) => {
    setAdditionalIncome(prev => prev.map(i => i.id === id ? { ...i, [field]: value } : i));
  };

  const addAdditionalIncome = () => {
    const newId = `add-${Date.now()}`;
    setAdditionalIncome([...additionalIncome, {
      id: newId,
      name: "Yeni Gelir",
      dailyRevenue: 0,
      profitMargin: 0,
    }]);
  };

  const removeAdditionalIncome = (id: string) => {
    if (additionalIncome.length > 1) {
      setAdditionalIncome(additionalIncome.filter(i => i.id !== id));
    }
  };

  const updateRentalUnit = (id: string, field: keyof RentalUnit, value: string | number) => {
    setRentalUnits(prev => prev.map(u => u.id === id ? { ...u, [field]: value } : u));
  };

  const addRentalUnit = () => {
    const newId = `unit-${Date.now()}`;
    setRentalUnits([...rentalUnits, {
      id: newId,
      name: "Yeni Ünite",
      m2: 0,
      unitRent: 0,
      occupancyRate: 80,
    }]);
  };

  const removeRentalUnit = (id: string) => {
    if (rentalUnits.length > 1) {
      setRentalUnits(rentalUnits.filter(u => u.id !== id));
    }
  };

  const formatNumber = (num: number) => new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 }).format(num);
  const formatDecimal = (num: number) => new Intl.NumberFormat("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(num);

  const inputStyle = "[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none";
  const cellClass = "border border-border/50 px-3 py-2 text-sm";
  const headerCellClass = "border border-border/50 px-3 py-2 text-sm font-semibold bg-gradient-to-b from-muted to-muted/50";
  const inputCellClass = "border border-border/50 p-0";

  return (
    <CalculatorLayout>
      <div ref={calculatorRef} className="pb-6">
        {/* Header */}
        <header className="text-center mb-6">
          <div className="inline-flex items-center gap-3 bg-gradient-to-r from-primary/20 via-primary/10 to-primary/20 px-6 py-3 rounded-full mb-2">
            <Fuel className="w-6 h-6 text-primary" />
            <h1 className="text-xl font-bold bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text" data-testid="text-title">
              GELİR YÖNTEMİ TABLOSU
            </h1>
          </div>
          <p className="text-xs text-muted-foreground">Otomasyon Kayıtları Dikkate Alınarak Hazırlanmıştır</p>
          <div className="mt-3">
            <Button size="sm" variant="outline" onClick={clearAll} data-testid="button-clear">
              <RotateCcw className="w-4 h-4 mr-1" /> Temizle
            </Button>
          </div>
        </header>

        {/* Fuel Types and ÖTV Table - Side by Side */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
          {/* Fuel Types Section */}
          <Card className="lg:col-span-2 overflow-hidden shadow-sm">
            <div className="bg-gradient-to-r from-orange-500/10 to-amber-500/10 px-4 py-2 border-b flex items-center gap-2">
              <Fuel className="w-4 h-4 text-orange-600" />
              <span className="font-semibold text-sm">Yakıt Türleri</span>
            </div>
            <CardContent className="p-0">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className={headerCellClass}>Yakıt Türü</th>
                    <th className={headerCellClass}>Birim Fiyat (KDV dahil)</th>
                    <th className={headerCellClass}>Birim Fiyat (KDV hariç)</th>
                    <th className={headerCellClass}>Kar Oranı (%)</th>
                    <th className={headerCellClass + " w-12"}></th>
                  </tr>
                </thead>
                <tbody>
                  {fuelCalculations.map((fuel, index) => (
                    <tr key={fuel.id} className="hover:bg-muted/30 transition-colors">
                      <td className={inputCellClass}>
                        <Input
                          value={fuel.name}
                          onChange={(e) => updateFuel(fuel.id, "name", e.target.value)}
                          className={`border-0 h-9 text-sm font-medium rounded-none focus-visible:ring-1 focus-visible:ring-inset ${inputStyle}`}
                          data-testid={`input-fuel-name-${index}`}
                        />
                      </td>
                      <td className={inputCellClass}>
                        <Input
                          type="number"
                          step="0.01"
                          min="0"
                          value={fuel.priceWithVat}
                          onChange={(e) => updateFuel(fuel.id, "priceWithVat", Math.max(0, Number(e.target.value)))}
                          className={`border-0 h-9 text-sm text-right rounded-none focus-visible:ring-1 focus-visible:ring-inset ${inputStyle}`}
                          data-testid={`input-fuel-price-${index}`}
                        />
                      </td>
                      <td className={cellClass + " text-right font-bold"} data-testid={`text-fuel-price-novat-${index}`}>
                        {formatDecimal(fuel.priceWithoutVat)}
                      </td>
                      <td className={inputCellClass}>
                        <Input
                          type="number"
                          step="0.5"
                          min="0"
                          max="100"
                          value={fuel.profitMargin}
                          onChange={(e) => updateFuel(fuel.id, "profitMargin", clamp(Number(e.target.value), 0, 100))}
                          className={`border-0 h-9 text-sm text-right rounded-none focus-visible:ring-1 focus-visible:ring-inset ${inputStyle}`}
                          data-testid={`input-fuel-margin-${index}`}
                        />
                      </td>
                      <td className={cellClass + " text-center"}>
                        {fuels.length > 1 && (
                          <Button size="icon" variant="ghost" onClick={() => removeFuel(fuel.id)} className="h-7 w-7" data-testid={`button-remove-fuel-${index}`}>
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                  <tr>
                    <td colSpan={5} className="border border-border/50 p-2 text-center bg-muted/20">
                      <Button size="sm" variant="outline" onClick={addFuel} className="h-8 gap-1.5 text-xs" data-testid="button-add-fuel">
                        <Plus className="w-4 h-4" /> Yakıt Ekle
                      </Button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </CardContent>
          </Card>

          {/* ÖTV Table - Horizontal Collapsible */}
          <div className="flex">
            {/* Toggle Button - Always visible */}
            <button
              onClick={() => setOtvTableOpen(!otvTableOpen)}
              className="flex items-center justify-center px-1 bg-gradient-to-b from-red-500/10 to-rose-500/10 border border-border/50 rounded-l-md hover:bg-red-500/20 transition-colors"
              data-testid="trigger-otv"
            >
              <ChevronDown className={`w-4 h-4 text-red-600 transition-transform duration-300 ${otvTableOpen ? "rotate-90" : "-rotate-90"}`} />
            </button>
            
            {/* Collapsible Content */}
            <div 
              className={`transition-all duration-300 ease-in-out overflow-hidden ${otvTableOpen ? "max-w-[380px] opacity-100" : "max-w-0 opacity-0"}`}
            >
              <Card className="overflow-hidden shadow-sm rounded-l-none border-l-0">
                <div className="bg-gradient-to-r from-red-500/10 to-rose-500/10 px-4 py-2 border-b flex items-center gap-2">
                  <FileText className="w-4 h-4 text-red-600" />
                  <span className="font-semibold text-sm whitespace-nowrap">ÖTV Tutarları</span>
                </div>
                <CardContent className="p-0">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr>
                        <th className={headerCellClass + " whitespace-nowrap"}>Ürün</th>
                        <th className={headerCellClass + " whitespace-nowrap"}>ÖTV (TL/L)</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="hover:bg-muted/30 transition-colors">
                        <td className={cellClass + " font-medium whitespace-nowrap"}>Kurşunsuz Benzin</td>
                        <td className={cellClass + " text-right font-bold text-red-600 dark:text-red-400"}>11,80</td>
                      </tr>
                      <tr className="hover:bg-muted/30 transition-colors">
                        <td className={cellClass + " font-medium whitespace-nowrap"}>Motorin (Dizel)</td>
                        <td className={cellClass + " text-right font-bold text-red-600 dark:text-red-400"}>10,90</td>
                      </tr>
                      <tr className="hover:bg-muted/30 transition-colors">
                        <td className={cellClass + " font-medium whitespace-nowrap"}>LPG (Otogaz)</td>
                        <td className={cellClass + " text-right font-bold text-red-600 dark:text-red-400"}>9,20</td>
                      </tr>
                    </tbody>
                  </table>
                  <div className="p-2 bg-muted/30 border-t text-xs text-muted-foreground text-center whitespace-nowrap">
                    3 Temmuz 2025 sonrası
                  </div>
                </CardContent>
                
                {/* ÖTV Checkbox */}
                <div className="p-3 border-t bg-gradient-to-r from-amber-50 to-yellow-50 dark:from-amber-950/30 dark:to-yellow-950/30">
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="otv-checkbox"
                      checked={calculateWithoutOtv}
                      onCheckedChange={(checked) => setCalculateWithoutOtv(checked === true)}
                      data-testid="checkbox-otv"
                    />
                    <label 
                      htmlFor="otv-checkbox" 
                      className="text-xs font-medium cursor-pointer select-none whitespace-nowrap"
                    >
                      ÖTV'den arındırılmış tutarları kullan
                    </label>
                  </div>
                  {calculateWithoutOtv && (
                    <p className="text-xs text-muted-foreground mt-2 pl-5 whitespace-nowrap">
                      Önce KDV, sonra ÖTV düşülür.
                    </p>
                  )}
                </div>
              </Card>
            </div>
          </div>
        </div>

        {/* Main Sales Table */}
        <Card className="mb-4 overflow-hidden shadow-sm">
          <div className="bg-gradient-to-r from-blue-500/10 to-cyan-500/10 px-4 py-2 border-b flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-blue-600" />
            <span className="font-semibold text-sm">Yakıt Satışları</span>
          </div>
          <CardContent className="p-0">
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className={headerCellClass}>SATIŞ</th>
                  <th className={headerCellClass}>
                    <div className="flex flex-col items-center">
                      <span>1. Dönem</span>
                      <div className="flex items-center gap-1 mt-1">
                        <Input
                          type="number"
                          min="0"
                          max="365"
                          value={period1Days}
                          onChange={(e) => setPeriod1Days(clamp(Number(e.target.value), 0, 365))}
                          className={`border h-6 w-14 text-xs text-center rounded ${inputStyle}`}
                          data-testid="input-period1-days"
                        />
                        <span className="text-xs font-normal">gün</span>
                      </div>
                    </div>
                  </th>
                  <th className={headerCellClass}>
                    <div className="flex flex-col items-center">
                      <span>2. Dönem</span>
                      <div className="flex items-center gap-1 mt-1">
                        <Input
                          type="number"
                          min="0"
                          max="365"
                          value={period2Days}
                          onChange={(e) => setPeriod2Days(clamp(Number(e.target.value), 0, 365))}
                          className={`border h-6 w-14 text-xs text-center rounded ${inputStyle}`}
                          data-testid="input-period2-days"
                        />
                        <span className="text-xs font-normal">gün</span>
                      </div>
                    </div>
                  </th>
                  <th className={headerCellClass}>
                    <div className="flex flex-col items-center">
                      <span>3. Dönem</span>
                      <div className="flex items-center gap-1 mt-1">
                        <Input
                          type="number"
                          min="0"
                          max="365"
                          value={period3Days}
                          onChange={(e) => setPeriod3Days(clamp(Number(e.target.value), 0, 365))}
                          className={`border h-6 w-14 text-xs text-center rounded ${inputStyle}`}
                          data-testid="input-period3-days"
                        />
                        <span className="text-xs font-normal">gün</span>
                      </div>
                    </div>
                  </th>
                  <th className={headerCellClass}>Ort. Günlük (Lt)</th>
                  <th className={headerCellClass}>Yıllık Ciro (TL)</th>
                  <th className={headerCellClass}>Yıllık Kar (TL)</th>
                </tr>
              </thead>
              <tbody>
                {fuelCalculations.map((fuel, index) => (
                  <tr key={fuel.id} className="hover:bg-muted/30 transition-colors">
                    <td className={cellClass + " font-medium"}>{fuel.name}</td>
                    <td className={inputCellClass}>
                      <Input
                        type="number"
                        min="0"
                        value={fuel.period1}
                        onChange={(e) => updateFuel(fuel.id, "period1", Math.max(0, Number(e.target.value)))}
                        className={`border-0 h-9 text-sm text-right rounded-none focus-visible:ring-1 focus-visible:ring-inset ${inputStyle}`}
                        data-testid={`input-fuel-p1-${index}`}
                      />
                    </td>
                    <td className={inputCellClass}>
                      <Input
                        type="number"
                        min="0"
                        value={fuel.period2}
                        onChange={(e) => updateFuel(fuel.id, "period2", Math.max(0, Number(e.target.value)))}
                        className={`border-0 h-9 text-sm text-right rounded-none focus-visible:ring-1 focus-visible:ring-inset ${inputStyle}`}
                        data-testid={`input-fuel-p2-${index}`}
                      />
                    </td>
                    <td className={inputCellClass}>
                      <Input
                        type="number"
                        min="0"
                        value={fuel.period3}
                        onChange={(e) => updateFuel(fuel.id, "period3", Math.max(0, Number(e.target.value)))}
                        className={`border-0 h-9 text-sm text-right rounded-none focus-visible:ring-1 focus-visible:ring-inset ${inputStyle}`}
                        data-testid={`input-fuel-p3-${index}`}
                      />
                    </td>
                    <td className={cellClass + " text-right font-bold"} data-testid={`text-fuel-daily-${index}`}>{formatDecimal(fuel.avgDailySales)}</td>
                    <td className={cellClass + " text-right font-bold"} data-testid={`text-fuel-revenue-${index}`}>{formatNumber(fuel.annualRevenue)}</td>
                    <td className={cellClass + " text-right font-bold text-blue-600 dark:text-blue-400"} data-testid={`text-fuel-profit-${index}`}>{formatNumber(fuel.annualProfit)}</td>
                  </tr>
                ))}
                <tr className="bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-950/30 dark:to-cyan-950/30">
                  <td colSpan={6} className={cellClass + " text-right font-bold"}>Yakıt Satışları Toplam</td>
                  <td className={cellClass + " text-right font-black text-blue-600 dark:text-blue-400"} data-testid="text-total-fuel-profit">{formatNumber(totalFuelProfit)}</td>
                </tr>
              </tbody>
            </table>
          </CardContent>
        </Card>

        {/* Additional Income Table - Collapsible */}
        <Collapsible open={additionalOpen} onOpenChange={setAdditionalOpen}>
          <Card className="mb-4 overflow-hidden shadow-sm">
            <CollapsibleTrigger asChild>
              <div className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 px-4 py-2 border-b flex items-center justify-between cursor-pointer hover:bg-green-500/20 transition-colors" data-testid="trigger-additional">
                <div className="flex items-center gap-2">
                  <Store className="w-4 h-4 text-green-600" />
                  <span className="font-semibold text-sm">Market, Lokanta vb. Satışları</span>
                  <span className="text-xs text-muted-foreground ml-2">Toplam: {formatNumber(totalAdditionalProfit)} TL</span>
                </div>
                <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${additionalOpen ? "rotate-180" : ""}`} />
              </div>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <CardContent className="p-0">
                <table className="w-full border-collapse">
                  <thead>
                    <tr>
                      <th className={headerCellClass}>Gelir Türü</th>
                      <th className={headerCellClass}>Günlük Ciro (TL)</th>
                      <th className={headerCellClass}>Kar Oranı (%)</th>
                      <th className={headerCellClass}>Yıllık Ciro (TL)</th>
                      <th className={headerCellClass}>Yıllık Kar (TL)</th>
                      <th className={headerCellClass + " w-12"}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {additionalCalculations.map((item, index) => (
                      <tr key={item.id} className="hover:bg-muted/30 transition-colors">
                        <td className={inputCellClass}>
                          <Input
                            value={item.name}
                            onChange={(e) => updateAdditionalIncome(item.id, "name", e.target.value)}
                            className={`border-0 h-9 text-sm font-medium rounded-none focus-visible:ring-1 focus-visible:ring-inset ${inputStyle}`}
                            data-testid={`input-additional-name-${index}`}
                          />
                        </td>
                        <td className={inputCellClass}>
                          <Input
                            type="number"
                            min="0"
                            value={item.dailyRevenue}
                            onChange={(e) => updateAdditionalIncome(item.id, "dailyRevenue", Math.max(0, Number(e.target.value)))}
                            className={`border-0 h-9 text-sm text-right rounded-none focus-visible:ring-1 focus-visible:ring-inset ${inputStyle}`}
                            data-testid={`input-additional-daily-${index}`}
                          />
                        </td>
                        <td className={inputCellClass}>
                          <Input
                            type="number"
                            min="0"
                            max="100"
                            value={item.profitMargin}
                            onChange={(e) => updateAdditionalIncome(item.id, "profitMargin", clamp(Number(e.target.value), 0, 100))}
                            className={`border-0 h-9 text-sm text-right rounded-none focus-visible:ring-1 focus-visible:ring-inset ${inputStyle}`}
                            data-testid={`input-additional-margin-${index}`}
                          />
                        </td>
                        <td className={cellClass + " text-right font-bold"}>{formatNumber(item.annualRevenue)}</td>
                        <td className={cellClass + " text-right font-bold text-green-600 dark:text-green-400"} data-testid={`text-additional-profit-${index}`}>{formatNumber(item.annualProfit)}</td>
                        <td className={cellClass + " text-center"}>
                          {additionalIncome.length > 1 && (
                            <Button size="icon" variant="ghost" onClick={() => removeAdditionalIncome(item.id)} className="h-7 w-7" data-testid={`button-remove-additional-${index}`}>
                              <Trash2 className="w-4 h-4 text-destructive" />
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                    <tr>
                      <td colSpan={6} className="border border-border/50 p-2 text-center bg-muted/20">
                        <Button size="sm" variant="outline" onClick={addAdditionalIncome} className="h-8 gap-1.5 text-xs" data-testid="button-add-additional">
                          <Plus className="w-4 h-4" /> Gelir Türü Ekle
                        </Button>
                      </td>
                    </tr>
                    <tr className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950/30 dark:to-emerald-950/30">
                      <td colSpan={5} className={cellClass + " text-right font-bold"}>Diğer Gelirler Toplam</td>
                      <td className={cellClass + " text-right font-black text-green-600 dark:text-green-400"} data-testid="text-total-additional-profit">{formatNumber(totalAdditionalProfit)}</td>
                    </tr>
                  </tbody>
                </table>
              </CardContent>
            </CollapsibleContent>
          </Card>
        </Collapsible>

        {/* Rental Income Table - Collapsible */}
        <Collapsible open={rentalOpen} onOpenChange={setRentalOpen}>
          <Card className="mb-4 overflow-hidden shadow-sm">
            <CollapsibleTrigger asChild>
              <div className="bg-gradient-to-r from-purple-500/10 to-violet-500/10 px-4 py-2 border-b flex items-center justify-between cursor-pointer hover:bg-purple-500/20 transition-colors" data-testid="trigger-rental">
                <div className="flex items-center gap-2">
                  <Building className="w-4 h-4 text-purple-600" />
                  <span className="font-semibold text-sm">Kira Geliri</span>
                  <span className="text-xs text-muted-foreground ml-2">Toplam: {formatNumber(totalRentalIncome)} TL</span>
                </div>
                <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${rentalOpen ? "rotate-180" : ""}`} />
              </div>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <CardContent className="p-0">
                <table className="w-full border-collapse">
                  <thead>
                    <tr>
                      <th className={headerCellClass + " min-w-[120px]"}>Birim</th>
                      <th className={headerCellClass + " w-16"}>M²</th>
                      <th className={headerCellClass + " w-20"}>TL/m²</th>
                      <th className={headerCellClass}>Aylık Kira (TL)</th>
                      <th className={headerCellClass + " w-20"}>Kar Oranı (%)</th>
                      <th className={headerCellClass}>Yıllık Kira (TL)</th>
                      <th className={headerCellClass + " w-12"}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {rentalCalculations.map((unit, index) => (
                      <tr key={unit.id} className="hover:bg-muted/30 transition-colors">
                        <td className={inputCellClass}>
                          <Input
                            value={unit.name}
                            onChange={(e) => updateRentalUnit(unit.id, "name", e.target.value)}
                            className={`border-0 h-9 text-sm font-medium rounded-none focus-visible:ring-1 focus-visible:ring-inset ${inputStyle}`}
                            data-testid={`input-rental-name-${index}`}
                          />
                        </td>
                        <td className={inputCellClass}>
                          <Input
                            type="number"
                            min="0"
                            value={unit.m2}
                            onChange={(e) => updateRentalUnit(unit.id, "m2", Math.max(0, Number(e.target.value)))}
                            className={`border-0 h-9 text-sm text-right rounded-none focus-visible:ring-1 focus-visible:ring-inset ${inputStyle}`}
                            data-testid={`input-rental-m2-${index}`}
                          />
                        </td>
                        <td className={inputCellClass}>
                          <Input
                            type="number"
                            min="0"
                            value={unit.unitRent}
                            onChange={(e) => updateRentalUnit(unit.id, "unitRent", Math.max(0, Number(e.target.value)))}
                            className={`border-0 h-9 text-sm text-right rounded-none focus-visible:ring-1 focus-visible:ring-inset ${inputStyle}`}
                            data-testid={`input-rental-rent-${index}`}
                          />
                        </td>
                        <td className={cellClass + " text-right font-bold"}>{formatNumber(unit.monthlyRent)}</td>
                        <td className={inputCellClass}>
                          <Input
                            type="number"
                            min="0"
                            max="100"
                            value={unit.occupancyRate}
                            onChange={(e) => updateRentalUnit(unit.id, "occupancyRate", clamp(Number(e.target.value), 0, 100))}
                            className={`border-0 h-9 text-sm text-right rounded-none focus-visible:ring-1 focus-visible:ring-inset ${inputStyle}`}
                            data-testid={`input-rental-occ-${index}`}
                          />
                        </td>
                        <td className={cellClass + " text-right font-bold text-purple-600 dark:text-purple-400"} data-testid={`text-rental-annual-${index}`}>{formatNumber(unit.annualRent)}</td>
                        <td className={cellClass + " text-center"}>
                          {rentalUnits.length > 1 && (
                            <Button size="icon" variant="ghost" onClick={() => removeRentalUnit(unit.id)} className="h-7 w-7" data-testid={`button-remove-rental-${index}`}>
                              <Trash2 className="w-4 h-4 text-destructive" />
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                    <tr>
                      <td colSpan={7} className="border border-border/50 p-2 text-center bg-muted/20">
                        <Button size="sm" variant="outline" onClick={addRentalUnit} className="h-8 gap-1.5 text-xs" data-testid="button-add-rental">
                          <Plus className="w-4 h-4" /> Kira Geliri Ekle
                        </Button>
                      </td>
                    </tr>
                    <tr className="bg-gradient-to-r from-purple-50 to-violet-50 dark:from-purple-950/30 dark:to-violet-950/30">
                      <td colSpan={6} className={cellClass + " text-right font-bold"}>Kira Gelirleri Toplam</td>
                      <td className={cellClass + " text-right font-black text-purple-600 dark:text-purple-400"} data-testid="text-total-rental">{formatNumber(totalRentalIncome)}</td>
                    </tr>
                  </tbody>
                </table>
              </CardContent>
            </CollapsibleContent>
          </Card>
        </Collapsible>

        {/* Capitalization Section - Prominent */}
        <Card className="mb-4 overflow-hidden shadow-lg border-2 border-primary/30">
          <div className="bg-gradient-to-r from-primary/20 via-primary/15 to-primary/20 px-4 py-3 border-b flex items-center gap-2">
            <Calculator className="w-5 h-5 text-primary" />
            <span className="font-bold text-base">Gelirin Sermayeye Dönüştürülmesi</span>
          </div>
          <CardContent className="p-0">
            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-border">
              <div className="p-6 text-center bg-gradient-to-b from-background to-muted/20">
                <div className="text-xs text-muted-foreground uppercase tracking-wide mb-2">Yıllık Net Gelir</div>
                <div className="text-2xl font-bold" data-testid="text-total-annual-income">{formatNumber(totalAnnualNetIncome)} TL</div>
              </div>
              <div className="p-6 text-center bg-gradient-to-b from-background to-muted/20">
                <div className="text-xs text-muted-foreground uppercase tracking-wide mb-2">Kapitalizasyon Oranı</div>
                <div className="flex items-center justify-center gap-1">
                  <span className="text-2xl font-bold">%</span>
                  <Input
                    type="number"
                    step="0.5"
                    min="0"
                    max="100"
                    value={capRate}
                    onChange={(e) => setCapRate(clamp(Number(e.target.value), 0, 100))}
                    className={`w-20 h-10 text-2xl font-bold text-center border-2 border-primary/30 rounded-lg ${inputStyle}`}
                    data-testid="input-cap-rate"
                  />
                </div>
              </div>
              <div className="p-6 text-center bg-gradient-to-b from-primary/10 to-primary/5">
                <div className="text-xs text-muted-foreground uppercase tracking-wide mb-2">Sermaye Değeri</div>
                <div className="text-3xl font-black text-primary" data-testid="text-capital-value">
                  {formatNumber(Math.round(capitalValue / 1000000) * 1000000)} TL
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <footer className="text-center text-xs text-muted-foreground">
          <p>Lokanta, market ve tekel satışları mizan verileri dikkate alınarak hesaplamalara dahil edilmiştir.</p>
        </footer>
      </div>

      <div className="flex justify-center mb-6">
        <ExportButton targetRef={calculatorRef} fileName="akaryakit-istasyonu-degerleme" isExporting={isExporting} setIsExporting={setIsExporting} />
      </div>
    </CalculatorLayout>
  );
}
