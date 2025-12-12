import { useRef, useState } from "react";
import { CalculatorLayout } from "@/components/calculators/calculator-layout";
import { ExportButton } from "@/components/calculators/export-button";
import { MapPin } from "lucide-react";

export default function ArsaDegerleme() {
  const calculatorRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);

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
          <p className="text-xs text-muted-foreground">Ekran görüntüsüne göre düzenlenecek</p>
        </header>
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
