import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Building2, Fuel, Calculator, MapPin } from "lucide-react";

const calculators = [
  {
    id: "otel-degerleme",
    title: "Otel Değerleme",
    description: "Otel yatırımlarınızın potansiyel değerini hesaplayın. Oda sayısı, fiyat, doluluk oranı ve daha fazlası.",
    icon: Building2,
    href: "/otel-degerleme",
    color: "text-primary",
    bgColor: "bg-primary/10",
  },
  {
    id: "akaryakit-istasyonu-degerleme",
    title: "Akaryakıt İstasyonu Değerleme",
    description: "Akaryakıt istasyonu yatırımlarınızın potansiyel değerini hesaplayın. Satış hacmi, marj ve daha fazlası.",
    icon: Fuel,
    href: "/akaryakit-istasyonu-degerleme",
    color: "text-chart-2",
    bgColor: "bg-chart-2/10",
  },
  {
    id: "arsa-degerleme",
    title: "Arsa Değerleme",
    description: "Arsa yatırımlarınızın potansiyel değerini hesaplayın. Emsal karşılaştırma yöntemi ile değerleme.",
    icon: MapPin,
    href: "/arsa-degerleme",
    color: "text-chart-3",
    bgColor: "bg-chart-3/10",
  },
  {
    id: "maliyet-degerleme",
    title: "Maliyet Yöntemi ile Değerleme",
    description: "Gayrimenkul değerlemesi için maliyet yaklaşımı. Arsa, yapı maliyeti ve amortisman hesabı.",
    icon: Calculator,
    href: "/maliyet-degerleme",
    color: "text-chart-4",
    bgColor: "bg-chart-4/10",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 py-12 md:py-16 lg:py-20">
        <header className="text-center mb-12 md:mb-16">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-primary/10 rounded-lg">
              <Calculator className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight" data-testid="text-title">
              Değerleme Araçları
            </h1>
          </div>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Profesyonel değerleme hesaplayıcıları ile yatırım kararlarınızı destekleyin
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {calculators.map((calc) => (
            <Link key={calc.id} href={calc.href}>
              <Card 
                className="h-full hover-elevate active-elevate-2 cursor-pointer transition-all border-2 border-transparent hover:border-primary/20"
                data-testid={`card-calculator-${calc.id}`}
              >
                <CardContent className="p-6 md:p-8">
                  <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-lg ${calc.bgColor}`}>
                      <calc.icon className={`w-8 h-8 ${calc.color}`} />
                    </div>
                    <div className="flex-1">
                      <h2 className="text-xl font-semibold mb-2" data-testid={`text-title-${calc.id}`}>
                        {calc.title}
                      </h2>
                      <p className="text-muted-foreground text-sm">
                        {calc.description}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        <footer className="mt-16 text-center text-sm text-muted-foreground">
          <p>
            Bu hesaplama araçları, yatırımların potansiyel değerini tahmin etmek için kullanılır.
            Sonuçlar yalnızca bilgilendirme amaçlıdır.
          </p>
        </footer>
      </div>
    </div>
  );
}
