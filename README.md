# Enterprise ERP SaaS System

## Overview
ระบบ ERP สำเร็จรูปสำหรับโรงงานขนาดกลาง-ใหญ่ พัฒนาด้วย React.js + ASP.NET Core Web API

## Tech Stack
- **Frontend:** React 18 + TypeScript + Tailwind CSS
- **Backend:** ASP.NET Core 8 Web API + EF Core
- **Database:** SQL Server 2022
- **Authentication:** JWT + Refresh Token
- **Caching:** Redis

## Features
- 🏭 Complete ERP Modules (Sales, Purchase, Inventory, Production, QC, Maintenance, HR, Accounting)
- 👥 Multi-tenant Architecture
- 🔐 Role-Based Access Control (RBAC)
- 🌏 Multi-language Support (Thai/English)
- 🌙 Dark/Light Mode
- 💳 Subscription System with PromptPay Integration

## Project Structure
```
ERP/
├── backend/                 # ASP.NET Core Web API
│   ├── src/
│   │   ├── ERP.API/        # Presentation Layer
│   │   ├── ERP.Application/ # Application Layer
│   │   ├── ERP.Domain/     # Domain Layer
│   │   └── ERP.Infrastructure/ # Infrastructure Layer
│   └── tests/
│       ├── ERP.UnitTests/
│       └── ERP.IntegrationTests/
├── frontend/               # React Application
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   ├── store/
│   │   ├── services/
│   │   ├── locales/
│   │   └── styles/
│   └── public/
└── docs/                   # Documentation
```

## Getting Started

### Prerequisites
- .NET 8 SDK
- Node.js 20+
- SQL Server 2022
- Redis (optional for development)

### Backend Setup
```bash
cd backend/src/ERP.API
dotnet restore
dotnet ef database update
dotnet run
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

## Subscription
- **Price:** 1,500 THB/month
- **Payment:** PromptPay (0957341170)

## License
Proprietary - All Rights Reserved
