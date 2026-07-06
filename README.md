# RoofMaster: Stock, Sales & Dispatch Management

RoofMaster is a comprehensive business control system designed specifically for roofing material suppliers. It digitizes the entire operation from stock receiving, to point of sale, mobile money payments, and secure dispatch via CCTV verification.

## Architecture (Monorepo)
- **Backend**: Node.js, Express, TypeScript, Prisma ORM, PostgreSQL (or MySQL)
- **Frontend (Web)**: Next.js 14 (App Router), React, Tailwind CSS
- **Mobile (Owner App)**: React Native, Expo Router

## Key Features
- **Role-Based Access Control**: Owner, Cashier, Inventory Clerk, Dispatch.
- **Inventory Management**: Track stock levels, prices, lengths, thickness, and color. Supports CSV Export/Import.
- **Sales & Quotations**: Generate complex quotes, confirm sales to deduct stock, and download PDF Invoices.
- **Payment Processing**: Process Cash or Mobile Money (Simulated USSD push for MTN, Airtel, Zamtel).
- **Dispatch & Gate Pass**: Generate secure gate passes. Approval triggers a mocked CCTV camera snapshot.
- **Owner Dashboard**: Real-time aggregation of today's sales, pending dispatches, and low stock alerts on both Web and Mobile.

---

## Setup Instructions

### 1. Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Environment Setup:
   Create a `.env` file in the `backend` folder:
   ```
   PORT=5000
   DATABASE_URL="postgresql://user:password@localhost:5432/roofmaster"
   JWT_SECRET="your-super-secret-key-for-dev"
   ```
4. Database Setup & Seeding:
   ```bash
   npx prisma migrate dev --name init
   npm run prisma:seed
   ```
   *(Note: The seeder creates an initial owner account: `owner@roofmaster.local` / `password123`)*
5. Start the server:
   ```bash
   npm run dev
   ```

### 2. Web Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Next.js server:
   ```bash
   npm run dev
   ```
4. Access the web app at `http://localhost:3000`

### 3. Mobile App (Expo) Setup
1. Navigate to the mobile directory:
   ```bash
   cd mobile
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Expo bundler:
   ```bash
   npx expo start
   ```
4. Scan the QR code with the Expo Go app on your physical device, or press `a` for Android emulator / `i` for iOS simulator.

---

## Technical Notes & Mocks
- **CCTV Integration**: Currently mocked in `backend/src/services/cctv.service.ts`. When a dispatch is approved, it "captures" a snapshot by generating a mock URL.
- **Mobile Money**: Currently mocked in `backend/src/services/payment.service.ts`. Processing a Mobile Money payment simulates a network request with a 90% success rate.
- **PDF Generation**: Handled by `pdfkit` in the backend.
- **CSV Import/Export**: Handled by `json2csv` and `csv-parser`.
