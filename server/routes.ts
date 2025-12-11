import type { Express } from "express";
import { createServer, type Server } from "http";

interface ExchangeRateResponse {
  rate: number;
  lastUpdated: string;
  source: string;
}

let cachedRate: ExchangeRateResponse | null = null;
let lastFetchTime: number = 0;
const CACHE_DURATION = 60000;

async function fetchExchangeRate(): Promise<ExchangeRateResponse> {
  const now = Date.now();
  
  if (cachedRate && now - lastFetchTime < CACHE_DURATION) {
    return cachedRate;
  }

  try {
    const response = await fetch(
      "https://api.frankfurter.app/latest?from=EUR&to=TRY"
    );
    
    if (!response.ok) {
      throw new Error("Failed to fetch exchange rate");
    }

    const data = await response.json();
    
    cachedRate = {
      rate: data.rates.TRY,
      lastUpdated: new Date().toISOString(),
      source: "Frankfurter API",
    };
    lastFetchTime = now;
    
    return cachedRate;
  } catch (error) {
    console.error("Exchange rate fetch error:", error);
    
    if (cachedRate) {
      return cachedRate;
    }
    
    return {
      rate: 36.50,
      lastUpdated: new Date().toISOString(),
      source: "Varsayılan",
    };
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.get("/api/exchange-rate", async (_req, res) => {
    try {
      const rateData = await fetchExchangeRate();
      res.json(rateData);
    } catch (error) {
      console.error("Error in /api/exchange-rate:", error);
      res.status(500).json({ error: "Failed to fetch exchange rate" });
    }
  });

  return httpServer;
}
