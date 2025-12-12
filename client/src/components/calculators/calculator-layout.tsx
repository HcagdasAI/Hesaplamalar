import { Link } from "wouter";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CalculatorLayoutProps {
  children: React.ReactNode;
}

export function CalculatorLayout({ children }: CalculatorLayoutProps) {
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 py-4">
        <Link href="/">
          <Button variant="ghost" size="sm" className="gap-2" data-testid="button-back-home">
            <ArrowLeft className="w-4 h-4" />
            Ana Sayfa
          </Button>
        </Link>
      </div>
      <div className="max-w-4xl mx-auto px-4 pb-8">
        {children}
      </div>
    </div>
  );
}
