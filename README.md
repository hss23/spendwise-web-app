
# SpendWise - Budget and Expense Tracker

## Project Overview

SpendWise is a comprehensive personal finance management application designed to help users track expenses, set budgets, and achieve financial goals. The application features a freemium model with ad-based unlocks and premium subscription options.

## Key Features

### Core Features
- **Expense Tracking**: Log and categorize daily expenses
- **Budget Management**: Create budgets for different spending categories
- **Spending Visualization**: View spending patterns through interactive charts
- **Recurring Expenses**: Set up and manage recurring expenses
- **Savings Goals**: Track progress toward savings goals

### Authentication & User Management
- **Phone-based Authentication**: Secure login via mobile number with OTP verification
- **User Profile Management**: Personalize your experience with profile settings
- **Onboarding Flow**: Guided setup for new users to configure preferences

### Premium Features
- **Unlimited Budgets & Categories**: No limitations on budget categories
- **Detailed Reports & Insights**: Advanced financial analytics
- **Receipt & Bill Scanning**: OCR technology to scan receipts
- **Multi-Currency Support**: Track expenses in different currencies
- **Ad-Free Experience**: No advertisements
- **Cloud Backup & Sync**: Secure Google Cloud integration for data backup and restore

### Ad-Based Unlocks (Free Tier)
- Watch ads to temporarily unlock premium features
- Unlock additional budget categories and expense entries
- Daily limit on ad-based unlocks

### Data Export Options
- **Multiple Formats**: Export your financial data in PDF, CSV, or JSON formats
- **Selective Exports**: Export specific data like expenses, budgets, or recurring payments
- **Full Backup**: Create a complete backup of all your financial data
- **Cloud Integration**: Backup and restore from Google Cloud (Premium feature)

## Project Architecture

SpendWise follows a modular architecture with feature-based organization:

```
📂 SpendWiseApp  # Root Project
│── 📂 app  # Base App - Entry Point
│── 📂 core  # Common Functionalities Used Across Modules
│── 📂 feature_home  # Dynamic Feature Module - Home
│── 📂 feature_expenses  # Dynamic Feature Module - Expense Tracker
│── 📂 feature_reports  # Dynamic Feature Module - Reports & Insights
│── 📂 feature_auth  # Dynamic Feature Module - Authentication
│── 📂 feature_settings  # Dynamic Feature Module - Settings & Preferences
│── 📂 feature_subscriptions  # Dynamic Feature Module - Premium Features
│── 📂 feature_ocr_scanning  # Dynamic Feature Module - Receipt Scanning (AI/ML)
```

### Module Structure

| Module | Dynamic Feature Module? | Reason |
|--------|------------------------|--------|
| 📂 app (Base App) | ❌ No | Required at first launch, manages navigation & dependencies. |
| 📂 core (Shared Logic) | ❌ No | Provides common utilities (API, Database, Firebase, DI). |
| 📂 feature_home (Home) | ❌ No | Frequently accessed dashboard, should be pre-installed. |
| 📂 feature_expenses (Expense Tracker) | ❌ No | Core functionality, used by all users. |
| 📂 feature_reports (Reports & Analytics) | ✅ Yes | Large module with charts & insights, not needed at first install. |
| 📂 feature_auth (Authentication) | ❌ No | Required at app startup for login/signup. |
| 📂 feature_settings (User Preferences) | ❌ No | Small in size, frequently accessed. |
| 📂 feature_subscriptions (Premium Features) | ✅ Yes | Monetization module, only needed for paying users. |
| 📂 feature_ocr_scanning (Receipt Scanning - AI/ML) | ✅ Yes | AI-heavy module, should be downloaded only when needed. |

Each feature module implements Clean Architecture with UI, ViewModel, Domain, and Data layers.

## Technology Stack

- **Frontend**: React, TypeScript, Tailwind CSS
- **UI Components**: shadcn/ui, Framer Motion
- **State Management**: React Context, local storage
- **Charts**: Recharts
- **Cloud Integration**: Google Cloud API

## Monetization Strategy

SpendWise implements a multi-tiered monetization approach:
1. **Free Tier**: Limited features with ad-based unlocks
2. **Premium Subscriptions**: Monthly ($2.99), Annual ($19.99), and Lifetime ($39.99) options
3. **Microtransactions**: One-time purchases for specific features

## Getting Started

To run the project locally:

```bash
# Install dependencies
npm install

# Start the development server
npm run dev
```

## User Flow

1. **Authentication**: Users log in with their phone number and verify with OTP
2. **Onboarding**: New users select currency and set up security preferences
3. **Profile Completion**: Users add personal information and profile photo
4. **Dashboard Access**: After profile completion, users gain access to the main dashboard

## Project Status

This project is currently in active development. New features and improvements are being added regularly.

## Documentation

For a deeper understanding of the application's architecture, business logic, and feature modules, refer to the [project documentation](./docs/README.md).
