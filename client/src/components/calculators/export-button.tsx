import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import html2canvas from "html2canvas";

interface ExportButtonProps {
  targetRef: React.RefObject<HTMLDivElement>;
  fileName: string;
  isExporting: boolean;
  setIsExporting: (value: boolean) => void;
}

export function ExportButton({
  targetRef,
  fileName,
  isExporting,
  setIsExporting,
}: ExportButtonProps) {
  const handleExport = async () => {
    if (!targetRef.current) return;
    
    setIsExporting(true);
    try {
      const container = targetRef.current;
      const inputs = container.querySelectorAll('input');
      const inputData: { input: HTMLInputElement; originalDisplay: string; placeholder: HTMLSpanElement }[] = [];
      
      inputs.forEach((input) => {
        const value = input.value || '0';
        const placeholder = document.createElement('span');
        placeholder.textContent = value;
        placeholder.style.cssText = `
          display: inline-flex;
          align-items: center;
          justify-content: ${input.style.textAlign === 'center' ? 'center' : 'flex-end'};
          width: 100%;
          height: 100%;
          padding: 0 12px;
          font-size: 14px;
          font-weight: inherit;
          color: inherit;
          background: transparent;
        `;
        
        if (input.classList.contains('text-center')) {
          placeholder.style.justifyContent = 'center';
        }
        if (input.classList.contains('text-right')) {
          placeholder.style.justifyContent = 'flex-end';
        }
        if (input.classList.contains('text-2xl')) {
          placeholder.style.fontSize = '24px';
          placeholder.style.fontWeight = '700';
        }
        
        inputData.push({
          input,
          originalDisplay: input.style.display,
          placeholder
        });
        
        input.style.display = 'none';
        input.parentNode?.insertBefore(placeholder, input);
      });
      
      const gradientTexts = container.querySelectorAll('.bg-clip-text');
      const gradientTextData: { el: HTMLElement; originalStyle: string }[] = [];
      
      gradientTexts.forEach((el) => {
        const htmlEl = el as HTMLElement;
        gradientTextData.push({
          el: htmlEl,
          originalStyle: htmlEl.style.cssText
        });
        htmlEl.style.background = 'none';
        htmlEl.style.backgroundClip = 'unset';
        htmlEl.style.webkitBackgroundClip = 'unset';
        htmlEl.style.webkitTextFillColor = 'unset';
        htmlEl.style.color = 'inherit';
      });
      
      const canvas = await html2canvas(container, {
        backgroundColor: "#f5f7f5",
        scale: 2,
        useCORS: true,
        logging: false,
      });
      
      inputData.forEach(({ input, originalDisplay, placeholder }) => {
        input.style.display = originalDisplay;
        placeholder.remove();
      });
      
      gradientTextData.forEach(({ el, originalStyle }) => {
        el.style.cssText = originalStyle;
      });
      
      const link = document.createElement("a");
      link.download = `${fileName}-${new Date().toISOString().split("T")[0]}.jpg`;
      link.href = canvas.toDataURL("image/jpeg", 0.95);
      link.click();
    } catch (error) {
      console.error("Export error:", error);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Button
      onClick={handleExport}
      disabled={isExporting}
      size="lg"
      className="gap-2"
      data-testid="button-export-image"
    >
      <Download className="w-5 h-5" />
      {isExporting ? "Dışa Aktarılıyor..." : "Görüntüyü Kaydet"}
    </Button>
  );
}
