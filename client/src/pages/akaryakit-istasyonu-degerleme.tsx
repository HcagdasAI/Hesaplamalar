import { useState, useMemo, useRef } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Fuel, Plus, Trash2 } from "lucide-react";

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
      const priceWithoutVat = fuel.priceWithVat / 1.20;
      const annualRevenue = avgDailySales * 365 * priceWithoutVat;
      const annualProfit = annualRevenue * fuel.profitMargin;
      return { ...fuel, avgDailySales, priceWithoutVat, annualRevenue, annualProfit };
    });
  }, [fuels, totalPeriodDays]);

  const totalFuelProfit = fuelCalculations.reduce((sum, f) => sum + f.annualProfit, 0);

  const additionalCalculations = useMemo(() => {
    return additionalIncome.map((item) => {
      const annualRevenue = item.dailyRevenue * 365;
      const annualProfit = annualRevenue * item.profitMargin;
      return { ...item, annualRevenue, annualProfit };
    });
  }, [additionalIncome]);

  const totalAdditionalProfit = additionalCalculations.reduce((sum, i) => sum + i.annualProfit, 0);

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

  const cellClass = "border border-border px-2 py-1 text-sm";
  const headerCellClass = "border border-border px-2 py-1 text-sm font-semibold bg-muted";
  const inputCellClass = "border border-border p-0";

  return (
    <CalculatorLayout>
      <div ref={calculatorRef} className="pb-6">
        <header className="text-center mb-4">
          <div className="flex items-center justify-center gap-2 mb-1">
            <Fuel className="w-5 h-5 text-primary" />
            <h1 className="text-lg font-bold" data-testid="text-title">GELİR YÖNTEMİ TABLOSU</h1>
          </div>
          <p className="text-xs text-muted-foreground">Otomasyon Kayıtları Dikkate Alınarak Hazırlanmıştır</p>
        </header>

        <Card className="mb-4">
          <CardContent className="p-3">
            {/* Fuel Types Table with Add Button */}
            <table className="w-full border-collapse mb-4">
              <thead>
                <tr>
                  <th className={headerCellClass}>Yakıt Türü</th>
                  <th className={headerCellClass}>Birim Fiyat (KDV dahil)</th>
                  <th className={headerCellClass}>Birim Fiyat (KDV hariç)</th>
                  <th className={headerCellClass}>Kar Oranı</th>
                  <th className={headerCellClass + " w-10"}></th>
                </tr>
              </thead>
              <tbody>
                {fuelCalculations.map((fuel, index) => (
                  <tr key={fuel.id}>
                    <td className={inputCellClass}>
                      <Input
                        value={fuel.name}
                        onChange={(e) => updateFuel(fuel.id, "name", e.target.value)}
                        className="border-0 h-8 text-sm font-medium rounded-none"
                        data-testid={`input-fuel-name-${index}`}
                      />
                    </td>
                    <td className={inputCellClass}>
                      <Input
                        type="number"
                        step="0.01"
                        value={fuel.priceWithVat}
                        onChange={(e) => updateFuel(fuel.id, "priceWithVat", Number(e.target.value))}
                        className="border-0 h-8 text-sm text-right rounded-none"
                        data-testid={`input-fuel-price-${index}`}
                      />
                    </td>
                    <td className={cellClass + " text-right"} data-testid={`text-fuel-price-novat-${index}`}>
                      {formatDecimal(fuel.priceWithoutVat)}
                    </td>
                    <td className={inputCellClass}>
                      <Input
                        type="number"
                        step="0.5"
                        value={(fuel.profitMargin * 100).toFixed(1)}
                        onChange={(e) => updateFuel(fuel.id, "profitMargin", Number(e.target.value) / 100)}
                        className="border-0 h-8 text-sm text-right rounded-none"
                        data-testid={`input-fuel-margin-${index}`}
                      />
                    </td>
                    <td className={cellClass + " text-center"}>
                      {fuels.length > 1 && (
                        <Button size="icon" variant="ghost" onClick={() => removeFuel(fuel.id)} className="h-6 w-6" data-testid={`button-remove-fuel-${index}`}>
                          <Trash2 className="w-3 h-3 text-destructive" />
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
                <tr>
                  <td colSpan={5} className={cellClass + " text-center"}>
                    <Button size="sm" variant="ghost" onClick={addFuel} className="h-7 gap-1 text-xs" data-testid="button-add-fuel">
                      <Plus className="w-3 h-3" /> Yakıt Ekle
                    </Button>
                  </td>
                </tr>
              </tbody>
            </table>

            {/* Main Sales Table */}
            <table className="w-full border-collapse mb-4">
              <thead>
                <tr>
                  <th className={headerCellClass}>SATIŞ</th>
                  <th className={headerCellClass}>
                    <div className="flex flex-col">
                      <span>1. Dönem</span>
                      <Input type="number" value={period1Days} onChange={(e) => setPeriod1Days(Number(e.target.value))} className="border-0 h-6 text-xs text-center rounded-none mt-1" data-testid="input-period1-days" />
                      <span className="text-xs font-normal">gün</span>
                    </div>
                  </th>
                  <th className={headerCellClass}>
                    <div className="flex flex-col">
                      <span>2. Dönem</span>
                      <Input type="number" value={period2Days} onChange={(e) => setPeriod2Days(Number(e.target.value))} className="border-0 h-6 text-xs text-center rounded-none mt-1" data-testid="input-period2-days" />
                      <span className="text-xs font-normal">gün</span>
                    </div>
                  </th>
                  <th className={headerCellClass}>
                    <div className="flex flex-col">
                      <span>3. Dönem</span>
                      <Input type="number" value={period3Days} onChange={(e) => setPeriod3Days(Number(e.target.value))} className="border-0 h-6 text-xs text-center rounded-none mt-1" data-testid="input-period3-days" />
                      <span className="text-xs font-normal">gün</span>
                    </div>
                  </th>
                  <th className={headerCellClass}>Ort. Günlük (Lt)</th>
                  <th className={headerCellClass}>Yıllık Ciro (TL)</th>
                  <th className={headerCellClass}>Yıllık Kar (TL)</th>
                </tr>
              </thead>
              <tbody>
                {fuelCalculations.map((fuel, index) => (
                  <tr key={fuel.id}>
                    <td className={cellClass + " font-medium"}>{fuel.name}</td>
                    <td className={inputCellClass}>
                      <Input
                        type="number"
                        value={fuel.period1}
                        onChange={(e) => updateFuel(fuel.id, "period1", Number(e.target.value))}
                        className="border-0 h-8 text-sm text-right rounded-none"
                        data-testid={`input-fuel-p1-${index}`}
                      />
                    </td>
                    <td className={inputCellClass}>
                      <Input
                        type="number"
                        value={fuel.period2}
                        onChange={(e) => updateFuel(fuel.id, "period2", Number(e.target.value))}
                        className="border-0 h-8 text-sm text-right rounded-none"
                        data-testid={`input-fuel-p2-${index}`}
                      />
                    </td>
                    <td className={inputCellClass}>
                      <Input
                        type="number"
                        value={fuel.period3}
                        onChange={(e) => updateFuel(fuel.id, "period3", Number(e.target.value))}
                        className="border-0 h-8 text-sm text-right rounded-none"
                        data-testid={`input-fuel-p3-${index}`}
                      />
                    </td>
                    <td className={cellClass + " text-right"} data-testid={`text-fuel-daily-${index}`}>{formatNumber(fuel.avgDailySales)}</td>
                    <td className={cellClass + " text-right"} data-testid={`text-fuel-revenue-${index}`}>{formatNumber(fuel.annualRevenue)}</td>
                    <td className={cellClass + " text-right font-semibold"} data-testid={`text-fuel-profit-${index}`}>{formatNumber(fuel.annualProfit)}</td>
                  </tr>
                ))}
                <tr className="bg-muted/50">
                  <td colSpan={6} className={cellClass + " text-right font-semibold"}>Yakıt Satışları Toplam</td>
                  <td className={cellClass + " text-right font-bold"} data-testid="text-total-fuel-profit">{formatNumber(totalFuelProfit)}</td>
                </tr>
              </tbody>
            </table>

            {/* Additional Income Table */}
            <table className="w-full border-collapse mb-4">
              <thead>
                <tr>
                  <th className={headerCellClass}>Market, Lokanta vb. Satışları</th>
                  <th className={headerCellClass}>Günlük Ciro (TL)</th>
                  <th className={headerCellClass}>Kar Oranı (%)</th>
                  <th className={headerCellClass}>Yıllık Ciro (TL)</th>
                  <th className={headerCellClass}>Yıllık Kar (TL)</th>
                </tr>
              </thead>
              <tbody>
                {additionalCalculations.map((item) => (
                  <tr key={item.id}>
                    <td className={cellClass}>{item.name}</td>
                    <td className={inputCellClass}>
                      <Input
                        type="number"
                        value={item.dailyRevenue}
                        onChange={(e) => updateAdditionalIncome(item.id, "dailyRevenue", Number(e.target.value))}
                        className="border-0 h-8 text-sm text-right rounded-none"
                        data-testid={`input-${item.id}-daily`}
                      />
                    </td>
                    <td className={inputCellClass}>
                      <Input
                        type="number"
                        value={(item.profitMargin * 100).toFixed(0)}
                        onChange={(e) => updateAdditionalIncome(item.id, "profitMargin", Number(e.target.value) / 100)}
                        className="border-0 h-8 text-sm text-right rounded-none"
                        data-testid={`input-${item.id}-margin`}
                      />
                    </td>
                    <td className={cellClass + " text-right"}>{formatNumber(item.annualRevenue)}</td>
                    <td className={cellClass + " text-right font-semibold"} data-testid={`text-${item.id}-profit`}>{formatNumber(item.annualProfit)}</td>
                  </tr>
                ))}
                <tr className="bg-muted/50">
                  <td colSpan={4} className={cellClass + " text-right font-semibold"}>Diğer Gelirler Toplam</td>
                  <td className={cellClass + " text-right font-bold"} data-testid="text-total-additional-profit">{formatNumber(totalAdditionalProfit)}</td>
                </tr>
              </tbody>
            </table>

            {/* Rental Income Table */}
            <table className="w-full border-collapse mb-4">
              <thead>
                <tr>
                  <th className={headerCellClass}>Kira Geliri</th>
                  <th className={headerCellClass}>M²</th>
                  <th className={headerCellClass}>Birim Kira (TL/m²)</th>
                  <th className={headerCellClass}>Aylık Kira (TL)</th>
                  <th className={headerCellClass}>Doluluk (%)</th>
                  <th className={headerCellClass}>Yıllık Kira (TL)</th>
                </tr>
              </thead>
              <tbody>
                {rentalCalculations.map((unit) => (
                  <tr key={unit.id}>
                    <td className={cellClass}>{unit.name}</td>
                    <td className={inputCellClass}>
                      <Input
                        type="number"
                        value={unit.m2}
                        onChange={(e) => updateRentalUnit(unit.id, "m2", Number(e.target.value))}
                        className="border-0 h-8 text-sm text-right rounded-none"
                        data-testid={`input-${unit.id}-m2`}
                      />
                    </td>
                    <td className={inputCellClass}>
                      <Input
                        type="number"
                        value={unit.unitRent}
                        onChange={(e) => updateRentalUnit(unit.id, "unitRent", Number(e.target.value))}
                        className="border-0 h-8 text-sm text-right rounded-none"
                        data-testid={`input-${unit.id}-rent`}
                      />
                    </td>
                    <td className={cellClass + " text-right"}>{formatNumber(unit.monthlyRent)}</td>
                    <td className={inputCellClass}>
                      <Input
                        type="number"
                        value={(unit.occupancyRate * 100).toFixed(0)}
                        onChange={(e) => updateRentalUnit(unit.id, "occupancyRate", Number(e.target.value) / 100)}
                        className="border-0 h-8 text-sm text-right rounded-none"
                        data-testid={`input-${unit.id}-occ`}
                      />
                    </td>
                    <td className={cellClass + " text-right font-semibold"} data-testid={`text-${unit.id}-annual`}>{formatNumber(unit.annualRent)}</td>
                  </tr>
                ))}
                <tr className="bg-muted/50">
                  <td colSpan={5} className={cellClass + " text-right font-semibold"}>Kira Gelirleri Toplam</td>
                  <td className={cellClass + " text-right font-bold"} data-testid="text-total-rental">{formatNumber(totalRentalIncome)}</td>
                </tr>
              </tbody>
            </table>

            {/* Capitalization Table */}
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th colSpan={2} className={headerCellClass + " text-center bg-primary/10"}>Gelirin Sermayeye Dönüştürülmesi</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className={cellClass + " w-1/2"}>Yıllık Net Gelir</td>
                  <td className={cellClass + " text-right font-bold"} data-testid="text-total-annual-income">{formatNumber(totalAnnualNetIncome)} TL</td>
                </tr>
                <tr>
                  <td className={cellClass}>Kapitalizasyon Oranı</td>
                  <td className={inputCellClass}>
                    <div className="flex items-center justify-end">
                      <span className="pr-1">%</span>
                      <Input
                        type="number"
                        step="0.5"
                        value={(capRate * 100).toFixed(1)}
                        onChange={(e) => setCapRate(Number(e.target.value) / 100)}
                        className="border-0 h-8 w-20 text-sm text-right rounded-none"
                        data-testid="input-cap-rate"
                      />
                    </div>
                  </td>
                </tr>
                <tr className="bg-primary/10">
                  <td className={cellClass + " font-bold text-lg"}>SERMAYE</td>
                  <td className={cellClass + " text-right font-bold text-lg text-primary"} data-testid="text-capital-value">
                    {formatNumber(Math.round(capitalValue / 1000000) * 1000000)} TL
                  </td>
                </tr>
              </tbody>
            </table>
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
