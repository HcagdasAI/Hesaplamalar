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
      const canvas = await html2canvas(targetRef.current, {
        backgroundColor: "#dfe6e0",
        scale: 2,
        useCORS: true,
        logging: false,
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
