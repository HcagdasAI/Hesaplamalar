import { useState, useMemo, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calculator, Plus, Trash2 } from "lucide-react";

import { CalculatorLayout } from "@/components/calculators/calculator-layout";
import { ExportButton } from "@/components/calculators/export-button";

type KatType = "-" | "B" | "Z" | "Z+1" | "Z+2" | "Z+3" | "Z+4" | "Z+5" | "Z+6";
type YapiSinifiType = "-" | "1/A" | "1/B" | "1/C" | "2/A" | "2/B" | "2/C" | "3/A" | "3/B" | "3/C" | "4/A" | "4/B" | "4/C";

interface PropertyRow {
  id: string;
  gayrimenkulAdi: string;
  kat: KatType;
  yapiSinifi: YapiSinifiType;
  yasalAlan: number;
  birimDeger: number;
  amortisman: number;
}

const DEFAULT_ROWS: PropertyRow[] = [
  { id: "row-arsa", gayrimenkulAdi: "ARSA", kat: "-", yapiSinifi: "-", yasalAlan: 69792, birimDeger: 7500, amortisman: 0 },
  { id: "row-1", gayrimenkulAdi: "FABRİKA BİNASI", kat: "Z+1", yapiSinifi: "2/C", yasalAlan: 15035, birimDeger: 12400, amortisman: 5 },
  { id: "row-2", gayrimenkulAdi: "İDARİ BİNA", kat: "Z+1", yapiSinifi: "3/B", yasalAlan: 651, birimDeger: 18200, amortisman: 5 },
  { id: "row-3", gayrimenkulAdi: "ASANSÖR TEST KULESİ", kat: "Z+6", yapiSinifi: "3/B", yasalAlan: 507, birimDeger: 18200, amortisman: 5 },
  { id: "row-4", gayrimenkulAdi: "SU DEPOSU", kat: "B", yapiSinifi: "1/C", yasalAlan: 925, birimDeger: 3300, amortisman: 5 },
  { id: "row-5", gayrimenkulAdi: "SUNDURMA", kat: "Z", yapiSinifi: "1/A", yasalAlan: 465, birimDeger: 2100, amortisman: 5 },
  { id: "row-6", gayrimenkulAdi: "GÜVENLİK BÖLÜMÜ", kat: "Z", yapiSinifi: "2/A", yasalAlan: 30, birimDeger: 6600, amortisman: 5 },
  { id: "row-7", gayrimenkulAdi: "KOMPRESÖR ODASI", kat: "Z", yapiSinifi: "2/A", yasalAlan: 58, birimDeger: 6600, amortisman: 5 },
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

  const [rows, setRows] = useState<PropertyRow[]>(DEFAULT_ROWS);
  const [serefiyeOrani, setSerefiyeOrani] = useState(5);

  const addRow = () => {
    const newId = `row-${Date.now()}`;
    setRows([...rows, {
      id: newId,
      gayrimenkulAdi: "",
      kat: "Z",
      yapiSinifi: "2/A",
      yasalAlan: 0,
      birimDeger: 0,
      amortisman: 5,
    }]);
  };

  const removeRow = (id: string) => {
    if (id === "row-arsa") return;
    if (rows.length > 1) {
      setRows(rows.filter(r => r.id !== id));
    }
  };

  const updateRow = (id: string, field: keyof PropertyRow, value: string | number) => {
    setRows(rows.map(r => r.id === id ? { ...r, [field]: value } : r));
  };

  const calculations = useMemo(() => {
    return rows.map(row => {
      const isArsa = row.id === "row-arsa";
      const yasalDeger = isArsa 
        ? row.yasalAlan * row.birimDeger 
        : row.yasalAlan * row.birimDeger * (1 - row.amortisman / 100);
      return { ...row, yasalDeger };
    });
  }, [rows]);

  const totals = useMemo(() => {
    const arsaRow = calculations.find(r => r.id === "row-arsa");
    const buildingRows = calculations.filter(r => r.id !== "row-arsa");
    
    const arsaDeger = arsaRow?.yasalDeger || 0;
    const toplamBinaAlani = buildingRows.reduce((sum, r) => sum + r.yasalAlan, 0);
    const toplamBinaDeger = buildingRows.reduce((sum, r) => sum + r.yasalDeger, 0);
    const serefiye = (arsaDeger + toplamBinaDeger) * (serefiyeOrani / 100);
    const genelToplam = arsaDeger + toplamBinaDeger + serefiye;
    
    return { arsaDeger, toplamBinaAlani, toplamBinaDeger, serefiye, genelToplam };
  }, [calculations, serefiyeOrani]);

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
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-sm bg-primary/20 px-3 py-1.5 rounded">
                YASAL DURUM DEĞERİ / KANAAT TABLOSU
              </h3>
              <Button size="sm" variant="outline" onClick={addRow} data-testid="button-add-row">
                <Plus className="w-4 h-4 mr-1" /> Satır Ekle
              </Button>
            </div>

            <div className="overflow-x-auto">
              <div className="min-w-[900px]">
                <div className="grid grid-cols-12 gap-1 text-xs font-medium text-muted-foreground border-b-2 border-primary/30 pb-2 bg-primary/5 p-2 rounded-t">
                  <div className="col-span-1 text-center">SIRA NO</div>
                  <div className="col-span-2">GAYRİMENKUL ADI</div>
                  <div className="col-span-1 text-center">KAT</div>
                  <div className="col-span-1 text-center">YAPI SINIFI</div>
                  <div className="col-span-2 text-right">YASAL ALAN (M²)</div>
                  <div className="col-span-2 text-right">BİRİM DEĞER (TL/M²)</div>
                  <div className="col-span-1 text-center">AMORTİSMAN (%)</div>
                  <div className="col-span-2 text-right">YASAL DEĞER (TL)</div>
                </div>

                {calculations.map((row, index) => {
                  const isArsa = row.id === "row-arsa";
                  return (
                    <div key={row.id} className="grid grid-cols-12 gap-1 items-center py-1.5 border-b border-border/30">
                      <div className="col-span-1 text-sm text-center">{index + 1}</div>
                      <div className="col-span-2">
                        {isArsa ? (
                          <span className="text-sm font-medium">ARSA</span>
                        ) : (
                          <Input
                            type="text"
                            value={row.gayrimenkulAdi}
                            onChange={(e) => updateRow(row.id, "gayrimenkulAdi", e.target.value)}
                            className="h-7 text-xs"
                            placeholder="Gayrimenkul adı"
                            data-testid={`input-name-${index}`}
                          />
                        )}
                      </div>
                      <div className="col-span-1">
                        {isArsa ? (
                          <span className="text-sm text-center block">-</span>
                        ) : (
                          <Select value={row.kat} onValueChange={(v) => updateRow(row.id, "kat", v)}>
                            <SelectTrigger className="h-7 text-xs" data-testid={`select-kat-${index}`}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="-">-</SelectItem>
                              <SelectItem value="B">B</SelectItem>
                              <SelectItem value="Z">Z</SelectItem>
                              <SelectItem value="Z+1">Z+1</SelectItem>
                              <SelectItem value="Z+2">Z+2</SelectItem>
                              <SelectItem value="Z+3">Z+3</SelectItem>
                              <SelectItem value="Z+4">Z+4</SelectItem>
                              <SelectItem value="Z+5">Z+5</SelectItem>
                              <SelectItem value="Z+6">Z+6</SelectItem>
                            </SelectContent>
                          </Select>
                        )}
                      </div>
                      <div className="col-span-1">
                        {isArsa ? (
                          <span className="text-sm text-center block">-</span>
                        ) : (
                          <Select value={row.yapiSinifi} onValueChange={(v) => updateRow(row.id, "yapiSinifi", v)}>
                            <SelectTrigger className="h-7 text-xs" data-testid={`select-sinif-${index}`}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="-">-</SelectItem>
                              <SelectItem value="1/A">1/A</SelectItem>
                              <SelectItem value="1/B">1/B</SelectItem>
                              <SelectItem value="1/C">1/C</SelectItem>
                              <SelectItem value="2/A">2/A</SelectItem>
                              <SelectItem value="2/B">2/B</SelectItem>
                              <SelectItem value="2/C">2/C</SelectItem>
                              <SelectItem value="3/A">3/A</SelectItem>
                              <SelectItem value="3/B">3/B</SelectItem>
                              <SelectItem value="3/C">3/C</SelectItem>
                              <SelectItem value="4/A">4/A</SelectItem>
                              <SelectItem value="4/B">4/B</SelectItem>
                              <SelectItem value="4/C">4/C</SelectItem>
                            </SelectContent>
                          </Select>
                        )}
                      </div>
                      <div className="col-span-2">
                        <Input
                          type="text"
                          value={formatNumber(row.yasalAlan)}
                          onChange={(e) => updateRow(row.id, "yasalAlan", parseNumber(e.target.value))}
                          className="h-7 text-xs text-right"
                          data-testid={`input-alan-${index}`}
                        />
                      </div>
                      <div className="col-span-2">
                        <Input
                          type="text"
                          value={formatNumber(row.birimDeger)}
                          onChange={(e) => updateRow(row.id, "birimDeger", parseNumber(e.target.value))}
                          className="h-7 text-xs text-right"
                          data-testid={`input-birim-${index}`}
                        />
                      </div>
                      <div className="col-span-1">
                        {isArsa ? (
                          <span className="text-sm text-center block">-</span>
                        ) : (
                          <Input
                            type="text"
                            value={formatNumber(row.amortisman)}
                            onChange={(e) => updateRow(row.id, "amortisman", parseNumber(e.target.value))}
                            className="h-7 text-xs text-center"
                            data-testid={`input-amortisman-${index}`}
                          />
                        )}
                      </div>
                      <div className="col-span-1 text-sm text-right text-destructive font-bold">
                        {formatNumber(row.yasalDeger)}
                      </div>
                      <div className="col-span-1 flex justify-end">
                        {!isArsa && (
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-7 w-7"
                            onClick={() => removeRow(row.id)}
                            disabled={rows.length <= 2}
                            data-testid={`button-remove-${index}`}
                          >
                            <Trash2 className="w-3 h-3 text-destructive" />
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}

                <div className="grid grid-cols-12 gap-1 items-center py-2 border-t border-border bg-muted/30">
                  <div className="col-span-1"></div>
                  <div className="col-span-2 font-semibold text-sm">ŞEREFİYE</div>
                  <div className="col-span-1"></div>
                  <div className="col-span-1"></div>
                  <div className="col-span-2"></div>
                  <div className="col-span-2"></div>
                  <div className="col-span-1">
                    <Input
                      type="text"
                      value={formatNumber(serefiyeOrani)}
                      onChange={(e) => setSerefiyeOrani(parseNumber(e.target.value))}
                      className="h-7 text-xs text-center"
                      data-testid="input-serefiye-oran"
                    />
                  </div>
                  <div className="col-span-2 text-sm text-right text-destructive font-bold">
                    {formatNumber(totals.serefiye)}
                  </div>
                </div>

                <div className="grid grid-cols-12 gap-1 items-center py-3 border-t-2 border-primary/30 bg-primary/10 rounded-b">
                  <div className="col-span-1"></div>
                  <div className="col-span-2 font-bold text-sm">GENEL TOPLAM</div>
                  <div className="col-span-1"></div>
                  <div className="col-span-1"></div>
                  <div className="col-span-2 text-sm text-right font-bold">{formatNumber(totals.toplamBinaAlani)}</div>
                  <div className="col-span-2"></div>
                  <div className="col-span-1"></div>
                  <div className="col-span-2 text-sm text-right font-bold text-primary text-base">
                    {formatNumber(totals.genelToplam)}
                  </div>
                </div>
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
                <span className="text-sm font-medium">{formatNumber(totals.arsaDeger)} TL</span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-border/50">
                <span className="text-sm text-muted-foreground">Yapı Değeri (Amortisman Düşülmüş)</span>
                <span className="text-sm font-medium">{formatNumber(totals.toplamBinaDeger)} TL</span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-border/50">
                <span className="text-sm text-muted-foreground">Şerefiye ({serefiyeOrani}%)</span>
                <span className="text-sm font-medium">{formatNumber(totals.serefiye)} TL</span>
              </div>
              <div className="flex items-center justify-between py-2 bg-primary/10 rounded px-2 mt-2">
                <span className="font-bold">GAYRİMENKUL TOPLAM DEĞERİ</span>
                <span className="text-lg font-bold text-primary">{formatNumber(totals.genelToplam)} TL</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-center mt-6" data-export-hidden>
          <ExportButton 
            targetRef={calculatorRef} 
            fileName="maliyet-degerleme" 
            isExporting={isExporting}
            setIsExporting={setIsExporting}
          />
        </div>
      </div>
    </CalculatorLayout>
  );
}
