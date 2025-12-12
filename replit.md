# Değerleme Araçları (Valuation Tools)

## Overview

A multi-page professional valuation calculator application. Users can access different valuation calculators (Hotel, Fuel Station) from a central home page. Each calculator allows users to input relevant parameters and receive real-time property valuations in both EUR and TRY currencies. The application fetches live exchange rates from an external API and performs calculations client-side with instant feedback.

### Available Calculators
- **Otel Değerleme** (/otel-degerleme): Hotel valuation based on room count, price, occupancy rate, profit margin, and discount rate
- **Akaryakıt İstasyonu Değerleme** (/akaryakit-istasyonu-degerleme): Fuel station valuation based on daily sales volume, price per liter, profit margin, and discount rate
- **Arsa Değerleme** (/arsa-degerleme): Land valuation with two input modes (manual entry vs floor table) and two calculation methods (Girişimci Karı vs Kat Karşılığı)

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight alternative to React Router)
- **State Management**: TanStack React Query for server state, React useState for local form state
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens defined in CSS variables
- **Build Tool**: Vite with path aliases (@/ for client/src, @shared/ for shared)

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript with ESM modules
- **API Pattern**: RESTful endpoints under /api prefix
- **Development**: Vite dev server with HMR proxied through Express

### Data Flow
1. Frontend requests exchange rate from /api/exchange-rate
2. Backend fetches from Frankfurter API with 60-second caching
3. User inputs trigger client-side valuation calculations
4. Results displayed in real-time without server roundtrips

### Valuation Formula
The hotel value is calculated as:
```
EUR Value = (rooms × price × days × occupancy × profitMargin) / discountRate
TRY Value = EUR Value × exchangeRate
```

### Design System
- Typography: Inter/Manrope fonts via Google Fonts
- Color scheme: Sage green tones with professional neutral palette
- Layout: Centered single-column calculator card (max-w-4xl)
- Spacing: Consistent use of Tailwind spacing units (2, 4, 6, 8, 12, 16, 24)

### Project Structure
```
client/           # Frontend React application
  src/
    components/ui/  # shadcn/ui components
    pages/          # Route components (home, not-found)
    hooks/          # Custom React hooks
    lib/            # Utilities and query client
server/           # Express backend
  routes.ts        # API endpoint definitions
  storage.ts       # In-memory data storage
shared/           # Shared types and schemas
  schema.ts        # Zod validation schemas
```

## External Dependencies

### APIs
- **Frankfurter API** (api.frankfurter.app): Free currency exchange rate API for EUR/TRY conversion. Cached server-side with 60-second TTL and fallback to default rate (36.50) on failure.

### Database
- **Drizzle ORM** configured with PostgreSQL dialect
- Schema defined in shared/schema.ts
- Currently uses in-memory storage (MemStorage class) as placeholder
- DATABASE_URL environment variable required for production PostgreSQL connection

### Key NPM Packages
- @tanstack/react-query: Server state management
- drizzle-orm + drizzle-zod: Database ORM with Zod schema generation
- zod: Runtime type validation for form inputs and API responses
- express: HTTP server framework
- Radix UI primitives: Accessible component foundations (dialog, slider, tabs, etc.)