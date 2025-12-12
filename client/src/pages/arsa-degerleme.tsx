import { useState, useMemo, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { MapPin, Plus, Trash2, ChevronDown, Building, Home, Store, Wrench, Layers } from "lucide-react";

import { CalculatorLayout } from "@/components/calculators/calculator-layout";
import { ExportButton } from "@/components/calculators/export-button";

type InputMode = "manual" | "table";
type CalculationMethod = "entrepreneur" | "floorExchange";
type FloorType = "BODRUM" | "ZEMİN" | "ASMA" | "NORMAL" | "ÇATI";
type PropertyType = "DÜKKAN" | "KONUT/BÜRO" | "ORTAK ALAN";

interface FloorRow {
  id: string;
  floor: FloorType;
  property: PropertyType;
  floorArea: number;
  commonArea: number;
  pricePerM2: number;
}

const DEFAULT_FLOOR_ROWS: FloorRow[] = [
  { id: "row-1", floor: "ZEMİN", property: "KONUT/BÜRO", floorArea: 65, commonArea: 15, pricePerM2: 45000 },
  { id: "row-2", floor: "NORMAL", property: "KONUT/BÜRO", floorArea: 70, commonArea: 10, pricePerM2: 55000 },
  { id: "row-3", floor: "NORMAL", property: "KONUT/BÜRO", floorArea: 70, commonArea: 10, pricePerM2: 55000 },
  { id: "row-4", floor: "NORMAL", property: "KONUT/BÜRO", floorArea: 70, commonArea: 10, pricePerM2: 55000 },
];

const formatNumber = (num: number, decimals = 0): string => {
  return new Intl.NumberFormat("tr-TR", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(num);
};

const parseNumber = (str: string): number => {
  const cleaned = str.replace(/\./g, "").replace(",", ".");
  return parseFloat(cleaned) || 0;
};

export default function ArsaDegerleme() {
  const calculatorRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);

  const [inputMode, setInputMode] = useState<InputMode>("manual");
  const [calculationMethod, setCalculationMethod] = useState<CalculationMethod>("entrepreneur");

  const [arsaOpen, setArsaOpen] = useState(true);
  const [konutOpen, setKonutOpen] = useState(true);
  const [dukkanOpen, setDukkanOpen] = useState(true);
  const [maliyetOpen, setMaliyetOpen] = useState(true);

  const [brutArsaAlani, setBrutArsaAlani] = useState(10000);
  const [terkMiktari, setTerkMiktari] = useState(0);
  const [konutAlani, setKonutAlani] = useState(19500);
  const [dukkanAlani, setDukkanAlani] = useState(0);
  const [ortakAlan, setOrtakAlan] = useState(3900);
  const [cevreDuzenlemesi, setCevreDuzenlemesi] = useState(0);
  const [konutM2SatisFiyati, setKonutM2SatisFiyati] = useState(100000);
  const [dukkanM2SatisFiyati, setDukkanM2SatisFiyati] = useState(0);
  const [insaatM2Maliyeti, setInsaatM2Maliyeti] = useState(25000);
  const [cevreDuzenlemeM2Maliyeti, setCevreDuzenlemeM2Maliyeti] = useState(0);
  const [yatirimGeriDonusOrani, setYatirimGeriDonusOrani] = useState(40);
  const [katKarsigiOrani, setKatKarsigiOrani] = useState(53);

  const [floorRows, setFloorRows] = useState<FloorRow[]>(DEFAULT_FLOOR_ROWS);

  const addFloorRow = () => {
    const newId = `row-${Date.now()}`;
    setFloorRows([...floorRows, {
      id: newId,
      floor: "NORMAL",
      property: "KONUT/BÜRO",
      floorArea: 70,
      commonArea: 10,
      pricePerM2: 55000,
    }]);
  };

  const removeFloorRow = (id: string) => {
    if (floorRows.length > 1) {
      setFloorRows(floorRows.filter(r => r.id !== id));
    }
  };

  const updateFloorRow = (id: string, field: keyof FloorRow, value: string | number) => {
    setFloorRows(floorRows.map(r => r.id === id ? { ...r, [field]: value } : r));
  };

  const tableCalculations = useMemo(() => {
    return floorRows.map(row => {
      const netArea = row.floorArea - row.commonArea;
      const value = netArea * row.pricePerM2;
      return { ...row, netArea, value };
    });
  }, [floorRows]);

  const tableTotals = useMemo(() => {
    const totalFloorArea = tableCalculations.reduce((sum, r) => sum + r.floorArea, 0);
    const totalCommonArea = tableCalculations.reduce((sum, r) => sum + r.commonArea, 0);
    const totalNetArea = tableCalculations.reduce((sum, r) => sum + r.netArea, 0);
    const totalValue = tableCalculations.reduce((sum, r) => sum + r.value, 0);
    
    const konutBuroRows = tableCalculations.filter(r => r.property === "KONUT/BÜRO");
    const dukkanRows = tableCalculations.filter(r => r.property === "DÜKKAN");
    const ortakAlanRows = tableCalculations.filter(r => r.property === "ORTAK ALAN");
    
    const konutNetArea = konutBuroRows.reduce((sum, r) => sum + r.netArea, 0);
    const dukkanNetArea = dukkanRows.reduce((sum, r) => sum + r.netArea, 0);
    const ortakAlanNetArea = ortakAlanRows.reduce((sum, r) => sum + r.commonArea, 0);
    
    return { totalFloorArea, totalCommonArea, totalNetArea, totalValue, konutNetArea, dukkanNetArea, ortakAlanNetArea };
  }, [tableCalculations]);

  const manualCalculations = useMemo(() => {
    const netArsaAlani = brutArsaAlani - terkMiktari;
    const toplamSatilabilirAlan = konutAlani + dukkanAlani;
    const toplamInsaatAlani = toplamSatilabilirAlan + ortakAlan;
    
    const konutGelir = konutAlani * konutM2SatisFiyati;
    const dukkanGelir = dukkanAlani * dukkanM2SatisFiyati;
    const satisGelir = konutGelir + dukkanGelir;
    
    const insaatMaliyeti = toplamInsaatAlani * insaatM2Maliyeti;
    const cevreMaliyeti = cevreDuzenlemesi * cevreDuzenlemeM2Maliyeti;
    const toplamMaliyet = insaatMaliyeti + cevreMaliyeti;

    const girisimciKarDeger = yatirimGeriDonusOrani > 0
      ? (satisGelir - toplamMaliyet) / (1 + yatirimGeriDonusOrani / 100)
      : 0;
    const girisimciBirimDeger = netArsaAlani > 0 ? girisimciKarDeger / netArsaAlani : 0;

    const katKarsiligiDeger = katKarsigiOrani > 0
      ? satisGelir * (katKarsigiOrani / 100)
      : 0;
    const katKarsiligiBirimDeger = netArsaAlani > 0 ? katKarsiligiDeger / netArsaAlani : 0;

    return {
      netArsaAlani,
      toplamSatilabilirAlan,
      toplamInsaatAlani,
      satisGelir,
      toplamMaliyet,
      girisimciKarDeger,
      girisimciBirimDeger,
      katKarsiligiDeger,
      katKarsiligiBirimDeger,
    };
  }, [brutArsaAlani, terkMiktari, konutAlani, dukkanAlani, ortakAlan, cevreDuzenlemesi, konutM2SatisFiyati, dukkanM2SatisFiyati, insaatM2Maliyeti, cevreDuzenlemeM2Maliyeti, yatirimGeriDonusOrani, katKarsigiOrani]);

  const tableBasedCalculations = useMemo(() => {
    const netArsaAlani = brutArsaAlani - terkMiktari;
    const toplamSatilabilirAlan = tableTotals.totalNetArea;
    const toplamInsaatAlani = tableTotals.totalFloorArea;
    
    const satisGelir = tableTotals.totalValue;
    
    const insaatMaliyeti = toplamInsaatAlani * insaatM2Maliyeti;
    const cevreMaliyeti = cevreDuzenlemesi * cevreDuzenlemeM2Maliyeti;
    const toplamMaliyet = insaatMaliyeti + cevreMaliyeti;

    const girisimciKarDeger = yatirimGeriDonusOrani > 0
      ? (satisGelir - toplamMaliyet) / (1 + yatirimGeriDonusOrani / 100)
      : 0;
    const girisimciBirimDeger = netArsaAlani > 0 ? girisimciKarDeger / netArsaAlani : 0;

    const katKarsiligiDeger = katKarsigiOrani > 0
      ? satisGelir * (katKarsigiOrani / 100)
      : 0;
    const katKarsiligiBirimDeger = netArsaAlani > 0 ? katKarsiligiDeger / netArsaAlani : 0;

    return {
      netArsaAlani,
      toplamSatilabilirAlan,
      toplamInsaatAlani,
      konutAlani: tableTotals.konutNetArea,
      dukkanAlani: tableTotals.dukkanNetArea,
      ortakAlan: tableTotals.totalCommonArea,
      satisGelir,
      toplamMaliyet,
      girisimciKarDeger,
      girisimciBirimDeger,
      katKarsiligiDeger,
      katKarsiligiBirimDeger,
    };
  }, [brutArsaAlani, terkMiktari, tableTotals, insaatM2Maliyeti, cevreDuzenlemesi, cevreDuzenlemeM2Maliyeti, yatirimGeriDonusOrani, katKarsigiOrani]);

  const calculations = inputMode === "manual" ? manualCalculations : tableBasedCalculations;

  const SectionHeader = ({ icon: Icon, title, isOpen, onToggle }: { icon: typeof MapPin; title: string; isOpen: boolean; onToggle: () => void }) => (
    <CollapsibleTrigger asChild>
      <button
        onClick={onToggle}
        className="flex items-center justify-between w-full p-3 bg-gradient-to-r from-primary/20 via-primary/10 to-transparent rounded-t-md hover-elevate"
        data-testid={`button-toggle-${title.toLowerCase().replace(/\s/g, "-")}`}
      >
        <div className="flex items-center gap-2">
          <Icon className="w-4 h-4 text-primary" />
          <span className="font-semibold text-sm">{title}</span>
        </div>
        <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform duration-200 ${isOpen ? "" : "-rotate-90"}`} />
      </button>
    </CollapsibleTrigger>
  );

  const InputRow = ({ label, value, onChange, suffix, calculated = false }: { label: string; value: number; onChange?: (v: number) => void; suffix?: string; calculated?: boolean }) => (
    <div className="flex items-center justify-between py-1.5 border-b border-border/50 last:border-0">
      <span className="text-sm text-muted-foreground">{label}</span>
      <div className="flex items-center gap-1">
        {calculated ? (
          <span className="text-sm font-medium text-destructive" data-testid={`text-${label.toLowerCase().replace(/\s/g, "-")}`}>
            {formatNumber(value)}
          </span>
        ) : (
          <Input
            type="text"
            value={formatNumber(value)}
            onChange={(e) => onChange?.(parseNumber(e.target.value))}
            className="w-28 h-8 text-right text-sm"
            data-testid={`input-${label.toLowerCase().replace(/\s/g, "-")}`}
          />
        )}
        {suffix && <span className="text-xs text-muted-foreground w-12">{suffix}</span>}
      </div>
    </div>
  );

  return (
    <CalculatorLayout>
      <div ref={calculatorRef} className="pb-6">
        <header className="text-center mb-6">
          <div className="inline-flex items-center gap-3 bg-gradient-to-r from-primary/20 via-primary/10 to-primary/20 px-6 py-3 rounded-full mb-2">
            <MapPin className="w-6 h-6 text-primary" />
            <h1 className="text-xl font-bold" data-testid="text-title">
              ARSA DEĞERLEME
            </h1>
          </div>
        </header>

        <Card className="mb-4">
          <CardContent className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label className="text-sm font-medium mb-3 block">Giriş Modu</Label>
                <RadioGroup
                  value={inputMode}
                  onValueChange={(v) => setInputMode(v as InputMode)}
                  className="flex flex-col gap-2"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="manual" id="manual" data-testid="radio-manual" />
                    <Label htmlFor="manual" className="text-sm cursor-pointer">Elle Giriş Yapacağım</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="table" id="table" data-testid="radio-table" />
                    <Label htmlFor="table" className="text-sm cursor-pointer">Kat Tablosu Kullanacağım</Label>
                  </div>
                </RadioGroup>
              </div>
              <div>
                <Label className="text-sm font-medium mb-3 block">Hesaplama Yöntemi</Label>
                <RadioGroup
                  value={calculationMethod}
                  onValueChange={(v) => setCalculationMethod(v as CalculationMethod)}
                  className="flex flex-col gap-2"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="entrepreneur" id="entrepreneur" data-testid="radio-entrepreneur" />
                    <Label htmlFor="entrepreneur" className="text-sm cursor-pointer">Girişimci Karı ile Hesaplama</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="floorExchange" id="floorExchange" data-testid="radio-floor-exchange" />
                    <Label htmlFor="floorExchange" className="text-sm cursor-pointer">Kat Karşılığı ile Hesaplama</Label>
                  </div>
                </RadioGroup>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className={`grid gap-4 ${inputMode === "table" ? "grid-cols-1 lg:grid-cols-2" : "grid-cols-1"}`}>
          <div className="space-y-4">
            <Collapsible open={arsaOpen} onOpenChange={setArsaOpen}>
              <Card>
                <SectionHeader icon={MapPin} title="ARSA BİLGİLERİ" isOpen={arsaOpen} onToggle={() => setArsaOpen(!arsaOpen)} />
                <CollapsibleContent>
                  <CardContent className="p-4 pt-2">
                    <InputRow label="Brüt Arsa Alanı" value={brutArsaAlani} onChange={setBrutArsaAlani} suffix="m²" />
                    <InputRow label="Terk Miktarı" value={terkMiktari} onChange={setTerkMiktari} suffix="m²" />
                    <InputRow label="Net Arsa Alanı" value={calculations.netArsaAlani} suffix="m²" calculated />
                  </CardContent>
                </CollapsibleContent>
              </Card>
            </Collapsible>

            {inputMode === "manual" && (
              <>
                <Collapsible open={konutOpen} onOpenChange={setKonutOpen}>
                  <Card>
                    <SectionHeader icon={Home} title="KONUT BİLGİLERİ" isOpen={konutOpen} onToggle={() => setKonutOpen(!konutOpen)} />
                    <CollapsibleContent>
                      <CardContent className="p-4 pt-2">
                        <InputRow label="Konut Alanı" value={konutAlani} onChange={setKonutAlani} suffix="m²" />
                        <InputRow label="Konut m² Satış Fiyatı" value={konutM2SatisFiyati} onChange={setKonutM2SatisFiyati} suffix="TL/m²" />
                      </CardContent>
                    </CollapsibleContent>
                  </Card>
                </Collapsible>

                <Collapsible open={dukkanOpen} onOpenChange={setDukkanOpen}>
                  <Card>
                    <SectionHeader icon={Store} title="DÜKKAN BİLGİLERİ" isOpen={dukkanOpen} onToggle={() => setDukkanOpen(!dukkanOpen)} />
                    <CollapsibleContent>
                      <CardContent className="p-4 pt-2">
                        <InputRow label="Dükkan Alanı" value={dukkanAlani} onChange={setDukkanAlani} suffix="m²" />
                        <InputRow label="Dükkan m² Satış Fiyatı" value={dukkanM2SatisFiyati} onChange={setDukkanM2SatisFiyati} suffix="TL/m²" />
                      </CardContent>
                    </CollapsibleContent>
                  </Card>
                </Collapsible>
              </>
            )}

            <Collapsible open={maliyetOpen} onOpenChange={setMaliyetOpen}>
              <Card>
                <SectionHeader icon={Wrench} title="MALİYET BİLGİLERİ" isOpen={maliyetOpen} onToggle={() => setMaliyetOpen(!maliyetOpen)} />
                <CollapsibleContent>
                  <CardContent className="p-4 pt-2">
                    {inputMode === "manual" && (
                      <InputRow label="Ortak Alan" value={ortakAlan} onChange={setOrtakAlan} suffix="m²" />
                    )}
                    {inputMode === "table" && (
                      <>
                        <InputRow label="Konut Alanı" value={tableBasedCalculations.konutAlani} suffix="m²" calculated />
                        <InputRow label="Dükkan Alanı" value={tableBasedCalculations.dukkanAlani} suffix="m²" calculated />
                        <InputRow label="Ortak Alan" value={tableBasedCalculations.ortakAlan} suffix="m²" calculated />
                      </>
                    )}
                    <InputRow label="Toplam Satılabilir Alan" value={calculations.toplamSatilabilirAlan} suffix="m²" calculated />
                    <InputRow label="Toplam İnşaat Alanı" value={calculations.toplamInsaatAlani} suffix="m²" calculated />
                    <InputRow label="Çevre Düzenlemesi" value={cevreDuzenlemesi} onChange={setCevreDuzenlemesi} suffix="m²" />
                    <InputRow label="Toplam İnşaat m² Maliyeti" value={insaatM2Maliyeti} onChange={setInsaatM2Maliyeti} suffix="TL/m²" />
                    <InputRow label="Çevre Düzenleme m² Maliyeti" value={cevreDuzenlemeM2Maliyeti} onChange={setCevreDuzenlemeM2Maliyeti} suffix="TL/m²" />
                    <div className="border-t border-border mt-2 pt-2">
                      <InputRow label="Satışlardan Elde Edilen Gelir" value={calculations.satisGelir} suffix="TL" calculated />
                      <InputRow label="Toplam İnşaat Maliyeti" value={calculations.toplamMaliyet} suffix="TL" calculated />
                    </div>
                  </CardContent>
                </CollapsibleContent>
              </Card>
            </Collapsible>

            <Card className="border-2 border-primary/30">
              <CardContent className="p-4">
                {calculationMethod === "entrepreneur" ? (
                  <>
                    <div className="flex items-center gap-2 mb-3">
                      <Building className="w-5 h-5 text-primary" />
                      <h3 className="font-semibold text-sm">Girişimci Karı ile Hesaplama</h3>
                    </div>
                    <InputRow label="Yatırımın Geri Dönüş Oranı" value={yatirimGeriDonusOrani} onChange={setYatirimGeriDonusOrani} suffix="%" />
                    <div className="bg-primary/5 rounded-md p-3 mt-3">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium">Arsa Değeri</span>
                        <span className="text-lg font-bold text-primary" data-testid="text-arsa-degeri">
                          {formatNumber(calculations.girisimciKarDeger)} TL
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Arsa m² Birim Değeri</span>
                        <span className="text-sm font-medium text-primary" data-testid="text-arsa-birim-degeri">
                          {formatNumber(calculations.girisimciBirimDeger, 2)} TL/m²
                        </span>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-2 mb-3">
                      <Layers className="w-5 h-5 text-primary" />
                      <h3 className="font-semibold text-sm">Kat Karşılığı ile Hesaplama</h3>
                    </div>
                    <InputRow label="Kat Karşılığı Oranı" value={katKarsigiOrani} onChange={setKatKarsigiOrani} suffix="%" />
                    <div className="bg-primary/5 rounded-md p-3 mt-3">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium">Arsa Değeri</span>
                        <span className="text-lg font-bold text-primary" data-testid="text-arsa-degeri-kat">
                          {formatNumber(calculations.katKarsiligiDeger)} TL
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Arsa m² Birim Değeri</span>
                        <span className="text-sm font-medium text-primary" data-testid="text-arsa-birim-degeri-kat">
                          {formatNumber(calculations.katKarsiligiBirimDeger, 2)} TL/m²
                        </span>
                      </div>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>

          {inputMode === "table" && (
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Layers className="w-5 h-5 text-primary" />
                    <h3 className="font-semibold text-sm">KAT TABLOSU</h3>
                  </div>
                  <Button size="sm" variant="outline" onClick={addFloorRow} data-testid="button-add-row">
                    <Plus className="w-4 h-4 mr-1" /> Satır Ekle
                  </Button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left py-2 px-1 font-medium text-muted-foreground">Sıra</th>
                        <th className="text-left py-2 px-1 font-medium text-muted-foreground">Kat</th>
                        <th className="text-left py-2 px-1 font-medium text-muted-foreground">Nitelik</th>
                        <th className="text-right py-2 px-1 font-medium text-muted-foreground">Kat Alanı</th>
                        <th className="text-right py-2 px-1 font-medium text-muted-foreground">Ortak Alan</th>
                        <th className="text-right py-2 px-1 font-medium text-muted-foreground">Net Alan</th>
                        <th className="text-right py-2 px-1 font-medium text-muted-foreground">m²/TL</th>
                        <th className="text-right py-2 px-1 font-medium text-muted-foreground">Değer</th>
                        <th className="w-8"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {tableCalculations.map((row, index) => (
                        <tr key={row.id} className="border-b border-border/50">
                          <td className="py-2 px-1">{index}</td>
                          <td className="py-2 px-1">
                            <Select
                              value={row.floor}
                              onValueChange={(v) => updateFloorRow(row.id, "floor", v)}
                            >
                              <SelectTrigger className="h-8 w-24" data-testid={`select-floor-${index}`}>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="BODRUM">BODRUM</SelectItem>
                                <SelectItem value="ZEMİN">ZEMİN</SelectItem>
                                <SelectItem value="ASMA">ASMA</SelectItem>
                                <SelectItem value="NORMAL">NORMAL</SelectItem>
                                <SelectItem value="ÇATI">ÇATI</SelectItem>
                              </SelectContent>
                            </Select>
                          </td>
                          <td className="py-2 px-1">
                            <Select
                              value={row.property}
                              onValueChange={(v) => updateFloorRow(row.id, "property", v)}
                            >
                              <SelectTrigger className="h-8 w-28" data-testid={`select-property-${index}`}>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="DÜKKAN">DÜKKAN</SelectItem>
                                <SelectItem value="KONUT/BÜRO">KONUT/BÜRO</SelectItem>
                                <SelectItem value="ORTAK ALAN">ORTAK ALAN</SelectItem>
                              </SelectContent>
                            </Select>
                          </td>
                          <td className="py-2 px-1">
                            <Input
                              type="text"
                              value={formatNumber(row.floorArea)}
                              onChange={(e) => updateFloorRow(row.id, "floorArea", parseNumber(e.target.value))}
                              className="h-8 w-20 text-right"
                              data-testid={`input-floor-area-${index}`}
                            />
                          </td>
                          <td className="py-2 px-1">
                            <Input
                              type="text"
                              value={formatNumber(row.commonArea)}
                              onChange={(e) => updateFloorRow(row.id, "commonArea", parseNumber(e.target.value))}
                              className="h-8 w-20 text-right"
                              data-testid={`input-common-area-${index}`}
                            />
                          </td>
                          <td className="py-2 px-1 text-right text-destructive font-medium">
                            {formatNumber(row.netArea)} m²
                          </td>
                          <td className="py-2 px-1">
                            <Input
                              type="text"
                              value={formatNumber(row.pricePerM2)}
                              onChange={(e) => updateFloorRow(row.id, "pricePerM2", parseNumber(e.target.value))}
                              className="h-8 w-24 text-right"
                              data-testid={`input-price-${index}`}
                            />
                          </td>
                          <td className="py-2 px-1 text-right text-destructive font-medium">
                            {formatNumber(row.value)} TL
                          </td>
                          <td className="py-2 px-1">
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => removeFloorRow(row.id)}
                              disabled={floorRows.length <= 1}
                              data-testid={`button-remove-row-${index}`}
                            >
                              <Trash2 className="w-4 h-4 text-destructive" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="border-t-2 border-primary/30 bg-primary/5">
                        <td colSpan={3} className="py-2 px-1 font-semibold">Toplam</td>
                        <td className="py-2 px-1 text-right font-semibold">{formatNumber(tableTotals.totalFloorArea)} m²</td>
                        <td className="py-2 px-1 text-right font-semibold">{formatNumber(tableTotals.totalCommonArea)} m²</td>
                        <td className="py-2 px-1 text-right font-semibold">{formatNumber(tableTotals.totalNetArea)} m²</td>
                        <td className="py-2 px-1"></td>
                        <td className="py-2 px-1 text-right font-semibold text-primary">{formatNumber(tableTotals.totalValue)} TL</td>
                        <td></td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <div className="flex justify-center mt-4">
        <ExportButton
          targetRef={calculatorRef}
          fileName="arsa-degerleme"
          isExporting={isExporting}
          setIsExporting={setIsExporting}
        />
      </div>
    </CalculatorLayout>
  );
}
