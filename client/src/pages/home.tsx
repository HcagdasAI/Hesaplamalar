import { useEffect } from "react";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Building2, Fuel, Calculator, MapPin } from "lucide-react";

const calculators = [
  {
    id: "otel-degerleme",
    title: "Otel Değerleme",
    icon: Building2,
    href: "/otel-degerleme",
    color: "text-primary",
    bgColor: "bg-primary/10",
  },
  {
    id: "akaryakit-istasyonu-degerleme",
    title: "Akaryakıt İstasyonu Değerleme",
    icon: Fuel,
    href: "/akaryakit-istasyonu-degerleme",
    color: "text-chart-2",
    bgColor: "bg-chart-2/10",
  },
  {
    id: "arsa-degerleme",
    title: "Arsa Değerleme",
    icon: MapPin,
    href: "/arsa-degerleme",
    color: "text-chart-3",
    bgColor: "bg-chart-3/10",
  },
  {
    id: "maliyet-degerleme",
    title: "Maliyet Yöntemi ile Değerleme",
    icon: Calculator,
    href: "/maliyet-degerleme",
    color: "text-chart-4",
    bgColor: "bg-chart-4/10",
  },
];

export default function Home() {
  useEffect(() => {
    document.title = "Hesaplamalar";
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 py-12 md:py-16 lg:py-20">
        <header className="text-center mb-12 md:mb-16">
          <div className="flex items-center justify-center gap-4">
            <div className="p-4 bg-primary/10 rounded-xl">
              <Calculator className="w-10 h-10 text-primary" />
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight" data-testid="text-title">
              Değerleme Araçları
            </h1>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {calculators.map((calc) => (
            <Link key={calc.id} href={calc.href}>
              <Card 
                className="h-full hover-elevate active-elevate-2 cursor-pointer transition-all border-2 border-transparent hover:border-primary/20"
                data-testid={`card-calculator-${calc.id}`}
              >
                <CardContent className="p-6 md:p-8">
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-lg ${calc.bgColor}`}>
                      <calc.icon className={`w-8 h-8 ${calc.color}`} />
                    </div>
                    <h2 className="text-xl md:text-2xl font-bold" data-testid={`text-title-${calc.id}`}>
                      {calc.title}
                    </h2>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        <footer className="mt-16 text-center text-sm text-muted-foreground">
          <p>
            Hatalı sonuç ihtimaline karşı, sonuçların kontrol edilmesi önerilir.
          </p>
        </footer>
      </div>
    </div>
  );
}
