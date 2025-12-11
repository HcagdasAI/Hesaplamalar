import { z } from "zod";

export const hotelValuationSchema = z.object({
  roomCount: z.number().min(1, "Oda sayısı en az 1 olmalıdır"),
  roomPrice: z.number().min(1, "Oda fiyatı girilmelidir"),
  operationalDays: z.number().min(180, "En az 180 gün").max(365, "En fazla 365 gün"),
  occupancyRate: z.number().min(0, "En az %0").max(100, "En fazla %100"),
  profitMargin: z.number().min(0.30).max(0.50),
  discountRate: z.number().min(0.06).max(0.085),
  exchangeRate: z.number().min(0.01, "Döviz kuru girilmelidir"),
});

export type HotelValuation = z.infer<typeof hotelValuationSchema>;

export interface ValuationResult {
  eurValue: number;
  tryValue: number;
}

export interface ExchangeRateData {
  rate: number;
  lastUpdated: string;
  source: string;
}
