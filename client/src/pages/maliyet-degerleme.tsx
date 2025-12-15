import { useState, useMemo, useRef, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Checkbox } from "@/components/ui/checkbox";
import { Calculator, Plus, Trash2, MapPin, Building, ChevronDown, RotateCcw } from "lucide-react";

import { CalculatorLayout } from "@/components/calculators/calculator-layout";
import { ExportButton } from "@/components/calculators/export-button";

type YapiSinifiType = "-" | "1/A" | "1/B" | "1/C" | "1/D" | "2/A" | "2/B" | "2/C" | "3/A" | "3/B" | "3/C" | "4/A" | "4/B" | "4/C" | "5/A" | "5/B" | "5/C" | "5/D" | "5/E";

const BAKANLIK_BIRIM_DEGER: Record<string, number> = {
  "-": 0,
  "1/A": 2100,
  "1/B": 3050,
  "1/C": 3300,
  "1/D": 3900,
  "2/A": 6600,
  "2/B": 10200,
  "2/C": 12400,
  "3/A": 17100,
  "3/B": 18200,
  "3/C": 19150,
  "4/A": 21500,
  "4/B": 27500,
  "4/C": 32600,
  "5/A": 34400,
  "5/B": 35600,
  "5/C": 39500,
  "5/D": 43400,
  "5/E": 86250,
};

interface BuildingRow {
  id: string;
  gayrimenkulAdi: string;
  kat: string;
  yapiSinifi: YapiSinifiType;
  yasalAlan: number;
  birimDeger: number;
  insaatSeviyesi: number;
  amortisman: number;
}

const DEFAULT_BUILDING_ROWS: BuildingRow[] = [
  { id: "row-1", gayrimenkulAdi: "FABRİKA BİNASI", kat: "Z+1", yapiSinifi: "2/C", yasalAlan: 15035, birimDeger: 12400, insaatSeviyesi: 100, amortisman: 5 },
  { id: "row-2", gayrimenkulAdi: "İDARİ BİNA", kat: "Z+1", yapiSinifi: "3/B", yasalAlan: 651, birimDeger: 18200, insaatSeviyesi: 100, amortisman: 5 },
  { id: "row-3", gayrimenkulAdi: "ASANSÖR TEST KULESİ", kat: "Z+6", yapiSinifi: "3/B", yasalAlan: 507, birimDeger: 18200, insaatSeviyesi: 100, amortisman: 5 },
  { id: "row-4", gayrimenkulAdi: "SU DEPOSU", kat: "B", yapiSinifi: "1/C", yasalAlan: 925, birimDeger: 3300, insaatSeviyesi: 100, amortisman: 5 },
  { id: "row-5", gayrimenkulAdi: "SUNDURMA", kat: "Z", yapiSinifi: "1/A", yasalAlan: 465, birimDeger: 2100, insaatSeviyesi: 100, amortisman: 5 },
  { id: "row-6", gayrimenkulAdi: "GÜVENLİK BÖLÜMÜ", kat: "Z", yapiSinifi: "2/A", yasalAlan: 30, birimDeger: 6600, insaatSeviyesi: 100, amortisman: 5 },
  { id: "row-7", gayrimenkulAdi: "KOMPRESÖR ODASI", kat: "Z", yapiSinifi: "2/A", yasalAlan: 58, birimDeger: 6600, insaatSeviyesi: 100, amortisman: 5 },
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

export default function MaliyetDegerleme() {
  const calculatorRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);

  const [arsaAlani, setArsaAlani] = useState(69792);
  const [arsaBirimDeger, setArsaBirimDeger] = useState(7500);

  const [buildingRows, setBuildingRows] = useState<BuildingRow[]>(DEFAULT_BUILDING_ROWS);
  const [useBakanlikDeger, setUseBakanlikDeger] = useState(true);

  const [serefiyeDeger, setSerefiyeDeger] = useState(25044995);
  const [yapilarOpen, setYapilarOpen] = useState(true);

  useEffect(() => {
    document.title = "Maliyet Değerleme";
  }, []);

  const addBuildingRow = () => {
    const newId = `row-${Date.now()}`;
    const defaultSinif: YapiSinifiType = "2/A";
    setBuildingRows([...buildingRows, {
      id: newId,
      gayrimenkulAdi: "",
      kat: "Z",
      yapiSinifi: defaultSinif,
      yasalAlan: 0,
      birimDeger: useBakanlikDeger ? BAKANLIK_BIRIM_DEGER[defaultSinif] : 0,
      insaatSeviyesi: 100,
      amortisman: 5,
    }]);
  };

  const removeBuildingRow = (id: string) => {
    if (buildingRows.length > 1) {
      setBuildingRows(buildingRows.filter(r => r.id !== id));
    }
  };

  const clearTable = () => {
    setArsaAlani(0);
    setArsaBirimDeger(0);
    setSerefiyeDeger(0);
    setBuildingRows([{
      id: `row-${Date.now()}`,
      gayrimenkulAdi: "",
      kat: "",
      yapiSinifi: "-",
      yasalAlan: 0,
      birimDeger: 0,
      insaatSeviyesi: 0,
      amortisman: 0,
    }]);
  };

  const updateBuildingRow = (id: string, field: keyof BuildingRow, value: string | number) => {
    setBuildingRows(buildingRows.map(r => {
      if (r.id !== id) return r;
      
      if (field === "yapiSinifi" && useBakanlikDeger) {
        return { 
          ...r, 
          yapiSinifi: value as YapiSinifiType,
          birimDeger: BAKANLIK_BIRIM_DEGER[value as string] || 0
        };
      }
      if (field === "yapiSinifi") {
        return { ...r, yapiSinifi: value as YapiSinifiType };
      }
      return { ...r, [field]: value } as BuildingRow;
    }));
  };

  const arsaDeger = useMemo(() => {
    return arsaAlani * arsaBirimDeger;
  }, [arsaAlani, arsaBirimDeger]);

  const buildingCalculations = useMemo(() => {
    return buildingRows.map(row => {
      const effectiveBirimDeger = useBakanlikDeger ? (BAKANLIK_BIRIM_DEGER[row.yapiSinifi] || 0) : row.birimDeger;
      const yasalDeger = row.yasalAlan * effectiveBirimDeger * (row.insaatSeviyesi / 100) * (1 - row.amortisman / 100);
      return { ...row, effectiveBirimDeger, yasalDeger };
    });
  }, [buildingRows, useBakanlikDeger]);

  const totals = useMemo(() => {
    const toplamBinaAlani = buildingCalculations.reduce((sum, r) => sum + r.yasalAlan, 0);
    const toplamBinaDeger = buildingCalculations.reduce((sum, r) => sum + r.yasalDeger, 0);
    const toplamBirimDeger = buildingCalculations.reduce((sum, r) => sum + r.effectiveBirimDeger, 0);
    const ortalamaBirimDeger = buildingCalculations.length > 0 ? toplamBirimDeger / buildingCalculations.length : 0;
    const genelToplam = arsaDeger + toplamBinaDeger + serefiyeDeger;
    
    return { toplamBinaAlani, toplamBinaDeger, ortalamaBirimDeger, genelToplam };
  }, [buildingCalculations, arsaDeger, serefiyeDeger]);

  return (
    <CalculatorLayout>
      <div ref={calculatorRef} className="pb-6">
        <header className="text-center mb-6">
          <div className="inline-flex items-center gap-3 bg-gradient-to-r from-primary/20 via-primary/10 to-primary/20 px-6 py-3 rounded-full mb-2">
            <Calculator className="w-6 h-6 text-primary" />
            <h1 className="text-xl font-bold" data-testid="text-title">
              MALİYET YÖNTEMİ İLE DEĞERLEME
            </h1>
          </div>
        </header>

        <Card className="mb-4">
          <CardContent className="p-4">
            <div className="flex items-center justify-center gap-2 mb-4">
              <MapPin className="w-5 h-5 text-primary" />
              <h3 className="font-semibold text-sm bg-primary/20 px-6 py-1.5 rounded">
                ARSA BİLGİLERİ
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <Label className="text-xs text-muted-foreground mb-1 block">Arsa Alanı (M²)</Label>
                <Input
                  type="text"
                  value={formatNumber(arsaAlani)}
                  onChange={(e) => setArsaAlani(parseNumber(e.target.value))}
                  className="text-right"
                  data-testid="input-arsa-alan"
                />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground mb-1 block">Birim Değer (TL/M²)</Label>
                <Input
                  type="text"
                  value={formatNumber(arsaBirimDeger)}
                  onChange={(e) => setArsaBirimDeger(parseNumber(e.target.value))}
                  className="text-right"
                  data-testid="input-arsa-birim"
                />
              </div>
              <div className="md:col-span-2">
                <Label className="text-xs text-muted-foreground mb-1 block">Arsa Değeri (TL)</Label>
                <div className="h-9 flex items-center justify-end px-3 bg-muted/50 rounded-md border">
                  <span className="text-base font-bold text-destructive" data-testid="text-arsa-deger">
                    {formatNumber(arsaDeger)}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Collapsible open={yapilarOpen} onOpenChange={setYapilarOpen}>
          <Card className="mb-4">
            <CollapsibleTrigger asChild>
              <button
                className="flex items-center justify-between w-full p-4 hover-elevate rounded-t-md"
                data-testid="button-toggle-yapilar"
              >
                <div className="flex items-center justify-center gap-2 flex-1">
                  <Building className="w-5 h-5 text-primary" />
                  <h3 className="font-semibold text-sm bg-primary/20 px-6 py-1.5 rounded">
                    YAPILAR
                  </h3>
                  {!yapilarOpen && (
                    <span className="ml-4 text-sm font-bold text-primary">
                      Toplam: {formatNumber(totals.toplamBinaDeger)} TL
                    </span>
                  )}
                </div>
                <ChevronDown className={`w-5 h-5 text-muted-foreground transition-transform duration-200 ${yapilarOpen ? "" : "-rotate-90"}`} />
              </button>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <CardContent className="p-4 pt-0">
                <div className="flex justify-between items-center mb-4">
                  <div className="flex items-center gap-2" data-export-hidden>
                    <Checkbox
                      id="bakanlik-deger"
                      checked={useBakanlikDeger}
                      onCheckedChange={(checked) => setUseBakanlikDeger(checked === true)}
                      data-testid="checkbox-bakanlik"
                    />
                    <Label htmlFor="bakanlik-deger" className="text-sm cursor-pointer">
                      Bakanlık Yapı Değerleri
                    </Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button size="sm" variant="outline" onClick={clearTable} data-testid="button-clear-table">
                      <RotateCcw className="w-4 h-4 mr-1" /> Temizle
                    </Button>
                    <Button size="sm" variant="outline" onClick={addBuildingRow} data-testid="button-add-row">
                      <Plus className="w-4 h-4 mr-1" /> Yapı Ekle
                    </Button>
                  </div>
                </div>

                <div>
                  <div>
                    <div className="grid grid-cols-11 gap-2 text-xs font-medium text-muted-foreground border-b-2 border-primary/30 pb-2 bg-primary/5 p-2 rounded-t">
                      <div className="col-span-2">YAPI ADI</div>
                      <div className="col-span-1 text-center">KAT</div>
                      <div className="col-span-1 text-center">YAPI SINIFI</div>
                      <div className="col-span-2 text-right">ALAN (M²)</div>
                      <div className="col-span-1 text-right">BİRİM DEĞER (TL/M²)</div>
                      <div className="col-span-1 text-center">İNŞAAT SEVİYESİ (%)</div>
                      <div className="col-span-1 text-center">AMORTİSMAN (%)</div>
                      <div className="col-span-2 text-right">DEĞER (TL)</div>
                    </div>

                    {buildingCalculations.map((row, index) => (
                      <div key={row.id} className="grid grid-cols-11 gap-2 items-center py-1.5 border-b border-border/30">
                        <div className="col-span-2">
                          <Input
                            type="text"
                            value={row.gayrimenkulAdi}
                            onChange={(e) => updateBuildingRow(row.id, "gayrimenkulAdi", e.target.value)}
                            className="h-7 text-xs"
                            placeholder="Yapı adı"
                            data-testid={`input-name-${index}`}
                          />
                        </div>
                        <div className="col-span-1">
                          <Input
                            type="text"
                            value={row.kat}
                            onChange={(e) => updateBuildingRow(row.id, "kat", e.target.value)}
                            className="h-7 text-xs text-center"
                            placeholder="Kat"
                            data-testid={`input-kat-${index}`}
                          />
                        </div>
                        <div className="col-span-1">
                          <Select value={row.yapiSinifi} onValueChange={(v) => updateBuildingRow(row.id, "yapiSinifi", v)}>
                            <SelectTrigger className="h-7 text-xs" data-testid={`select-sinif-${index}`}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="-">-</SelectItem>
                              <SelectItem value="1/A">1/A</SelectItem>
                              <SelectItem value="1/B">1/B</SelectItem>
                              <SelectItem value="1/C">1/C</SelectItem>
                              <SelectItem value="1/D">1/D</SelectItem>
                              <SelectItem value="2/A">2/A</SelectItem>
                              <SelectItem value="2/B">2/B</SelectItem>
                              <SelectItem value="2/C">2/C</SelectItem>
                              <SelectItem value="3/A">3/A</SelectItem>
                              <SelectItem value="3/B">3/B</SelectItem>
                              <SelectItem value="3/C">3/C</SelectItem>
                              <SelectItem value="4/A">4/A</SelectItem>
                              <SelectItem value="4/B">4/B</SelectItem>
                              <SelectItem value="4/C">4/C</SelectItem>
                              <SelectItem value="5/A">5/A</SelectItem>
                              <SelectItem value="5/B">5/B</SelectItem>
                              <SelectItem value="5/C">5/C</SelectItem>
                              <SelectItem value="5/D">5/D</SelectItem>
                              <SelectItem value="5/E">5/E</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="col-span-2">
                          <Input
                            type="text"
                            value={formatNumber(row.yasalAlan)}
                            onChange={(e) => updateBuildingRow(row.id, "yasalAlan", parseNumber(e.target.value))}
                            className="h-7 text-xs text-right"
                            data-testid={`input-alan-${index}`}
                          />
                        </div>
                        <div className="col-span-1">
                          {useBakanlikDeger ? (
                            <div className="h-7 flex items-center justify-end px-2 bg-muted/50 rounded-md border text-xs">
                              {formatNumber(row.effectiveBirimDeger)}
                            </div>
                          ) : (
                            <Input
                              type="text"
                              value={formatNumber(row.birimDeger)}
                              onChange={(e) => updateBuildingRow(row.id, "birimDeger", parseNumber(e.target.value))}
                              className="h-7 text-xs text-right"
                              data-testid={`input-birim-${index}`}
                            />
                          )}
                        </div>
                        <div className="col-span-1">
                          <Select value={String(row.insaatSeviyesi)} onValueChange={(v) => updateBuildingRow(row.id, "insaatSeviyesi", Number(v))}>
                            <SelectTrigger className="h-7 text-xs" data-testid={`select-insaat-${index}`}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {Array.from({ length: 101 }, (_, i) => (
                                <SelectItem key={i} value={String(i)}>{i}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="col-span-1">
                          <Select value={String(row.amortisman)} onValueChange={(v) => updateBuildingRow(row.id, "amortisman", Number(v))}>
                            <SelectTrigger className="h-7 text-xs" data-testid={`select-amortisman-${index}`}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {Array.from({ length: 21 }, (_, i) => (
                                <SelectItem key={i * 5} value={String(i * 5)}>{i * 5}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="col-span-2 flex items-center justify-end gap-1">
                          <span className="text-sm text-right text-destructive font-bold flex-1">
                            {formatNumber(row.yasalDeger)}
                          </span>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-7 w-7 shrink-0"
                            onClick={() => removeBuildingRow(row.id)}
                            disabled={buildingRows.length <= 1}
                            data-testid={`button-remove-${index}`}
                          >
                            <Trash2 className="w-3 h-3 text-destructive" />
                          </Button>
                        </div>
                      </div>
                    ))}

                    <div className="grid grid-cols-11 gap-2 items-center py-2 border-t-2 border-primary/30 bg-primary/10 rounded-b mt-1">
                      <div className="col-span-4 font-bold text-sm">YAPI TOPLAMI</div>
                      <div className="col-span-2 text-sm text-right font-bold">{formatNumber(totals.toplamBinaAlani)}</div>
                      <div className="col-span-1 text-xs text-right text-muted-foreground">
                        Ort: {formatNumber(totals.ortalamaBirimDeger)}
                      </div>
                      <div className="col-span-2"></div>
                      <div className="col-span-2 text-sm text-right font-bold text-primary">
                        {formatNumber(totals.toplamBinaDeger)}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </CollapsibleContent>
          </Card>
        </Collapsible>

        <Card className="mb-4">
          <CardContent className="p-4">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Calculator className="w-5 h-5 text-primary" />
              <h3 className="font-semibold text-sm bg-primary/20 px-6 py-1.5 rounded">
                ŞEREFİYE
              </h3>
            </div>

            <div className="flex justify-center">
              <div className="w-full max-w-md">
                <Label className="text-xs text-muted-foreground mb-1 block text-center">Şerefiye Değeri (TL)</Label>
                <Input
                  type="text"
                  value={formatNumber(serefiyeDeger)}
                  onChange={(e) => setSerefiyeDeger(parseNumber(e.target.value))}
                  className="text-right"
                  data-testid="input-serefiye-deger"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-2 border-primary/30">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <Calculator className="w-5 h-5 text-primary" />
              <h3 className="font-semibold text-sm">DEĞERLEME SONUCU</h3>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between py-1.5 border-b border-border/50">
                <span className="text-sm text-muted-foreground">Arsa Değeri</span>
                <span className="text-sm font-medium">{formatNumber(arsaDeger)} TL</span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-border/50">
                <span className="text-sm text-muted-foreground">Yapı Değeri</span>
                <span className="text-sm font-medium">{formatNumber(totals.toplamBinaDeger)} TL</span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-border/50">
                <span className="text-sm text-muted-foreground">Şerefiye</span>
                <span className="text-sm font-medium">{formatNumber(serefiyeDeger)} TL</span>
              </div>
              <div className="flex items-center justify-between py-2 bg-primary/10 rounded px-2 mt-2">
                <span className="font-bold">GAYRİMENKUL TOPLAM DEĞERİ</span>
                <span className="text-lg font-bold text-primary">{formatNumber(totals.genelToplam)} TL</span>
              </div>
            </div>
          </CardContent>
        </Card>

      </div>

      <div className="flex justify-center mb-6">
        <ExportButton 
          targetRef={calculatorRef} 
          fileName="maliyet-degerleme" 
          isExporting={isExporting}
          setIsExporting={setIsExporting}
        />
      </div>
    </CalculatorLayout>
  );
}
