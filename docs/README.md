# SpendWise Documentation

Welcome to the SpendWise documentation. This wiki contains comprehensive information about the SpendWise personal finance application, including its architecture, features, user flows, and implementation details.

## Business Overview

### Target Audience
- Budget-conscious individuals
- People looking to improve their financial habits
- Users seeking visual insights into their spending patterns
- Anyone wanting to set and track financial goals

### Value Proposition
SpendWise helps users:
- Understand where their money goes
- Develop better spending habits
- Set realistic financial goals
- Reduce financial stress through better planning
- Secure their financial data with cloud backup options

## UI Style Guide

### Color Palette

SpendWise uses a carefully selected color palette that conveys trust, security, and clarity:

#### Primary Colors
- **SpendWise Blue (`#3B82F6`)**: Primary brand color used for buttons, links, and key UI elements
- **SpendWise Light Blue (`#93C5FD`)**: Used for secondary elements, highlights, and hover states
- **SpendWise Dark Blue (`#1E40AF`)**: Used for emphasis and important elements
- **SpendWise Accent (`#38BDF8`)**: Used to draw attention to specific elements

#### Neutral Colors
- **SpendWise White (`#FFFFFF`)**: Background color for cards and primary surfaces
- **SpendWise Off-White (`#F8FAFC`)**: Secondary background color
- **SpendWise Light Gray (`#F1F5F9`)**: Used for subtle backgrounds, input fields, and disabled states
- **SpendWise Gray (`#64748B`)**: Used for secondary text, icons, and borders
- **SpendWise Dark Gray (`#334155`)**: Used for primary text
- **SpendWise Darker Gray (`#1E293B`)**: Used for headers and important text

#### Semantic Colors
- **Success (`#10B981`)**: Indicates successful actions and positive metrics
- **Warning (`#F59E0B`)**: Indicates warnings and approaching limits
- **Danger (`#EF4444`)**: Indicates errors, destructive actions, and exceeded limits

### Typography

SpendWise uses a carefully chosen typography system to ensure readability and hierarchy across the application.

#### Font Family
The primary font used throughout the application is **Inter**, a highly readable sans-serif typeface designed for screens:

```css
font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
```

#### Font Weights
- **Light (300)**: Used for large display text
- **Regular (400)**: Used for body text
- **Medium (500)**: Used for emphasized text and subheadings
- **Semibold (600)**: Used for section headings and buttons
- **Bold (700)**: Used for main headings and strong emphasis

#### Font Sizes
- **xs (0.75rem / 12px)**: Used for tiny text, badges, and labels
- **sm (0.875rem / 14px)**: Used for secondary text, captions, and metadata
- **base (1rem / 16px)**: Used for body text and primary content
- **lg (1.125rem / 18px)**: Used for section headings and emphasized content
- **xl (1.25rem / 20px)**: Used for page headings and feature headings
- **2xl (1.5rem / 24px)**: Used for major headings
- **3xl (1.875rem / 30px)**: Used for hero sections and main titles
- **4xl (2.25rem / 36px)**: Used for primary landing page headings
- **5xl (3rem / 48px)**: Used for major promotional content

#### Line Heights
- **tight (1.25)**: Used for headings
- **normal (1.5)**: Used for body text
- **relaxed (1.75)**: Used for readable paragraphs

#### Text Styles

**Headers**
```css
.h1 {
  @apply text-3xl font-bold text-spendwise-darkGray mb-6;
}

.h2 {
  @apply text-2xl font-semibold text-spendwise-darkGray mb-4;
}

.h3 {
  @apply text-xl font-semibold text-spendwise-darkGray mb-3;
}

.h4 {
  @apply text-lg font-medium text-spendwise-darkGray mb-2;
}
```

**Body Text**
```css
.body-large {
  @apply text-lg text-spendwise-darkGray leading-relaxed;
}

.body {
  @apply text-base text-spendwise-darkGray leading-normal;
}

.body-small {
  @apply text-sm text-spendwise-gray leading-normal;
}

.caption {
  @apply text-xs text-spendwise-gray leading-tight;
}
```

**Special Text Styles**
```css
.highlighted {
  @apply font-semibold text-spendwise-blue;
}

.success-text {
  @apply text-spendwise-success;
}

.warning-text {
  @apply text-spendwise-warning;
}

.error-text {
  @apply text-spendwise-danger;
}
```

### UI Components

#### Buttons
- **Primary Button**: Blue background with white text
- **Secondary Button**: Light gray background with dark text
- **Danger Button**: Red background with white text
- **Outline Button**: Transparent with border
- **Text Button**: No background, just colored text
- **Icon Button**: Circular button with icon

#### Cards
- **Standard Card**: White background with subtle shadow
- **Highlighted Card**: White background with blue accent and stronger shadow
- **Alert Card**: Colored background matching severity (success, warning, danger)

#### Inputs
- **Text Input**: White background with light gray border
- **Dropdown**: White background with light gray border and dropdown icon
- **Checkbox**: Custom styled checkbox with blue accent when checked
- **Radio Button**: Custom styled radio with blue accent when selected
- **Toggle**: Sliding toggle with blue background when active

## Project Architecture

SpendWise follows a modular architecture with clear separation of concerns:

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
│── 📂 feature_cloud_backup  # Dynamic Feature Module - Cloud Backup & Sync
│── 📂 feature_ocr_scanning  # Dynamic Feature Module - Receipt Scanning (AI/ML)
```

Each feature module follows the Clean Architecture pattern with:
- UI layer (React components and screens)
- ViewModel layer (state management)
- Domain layer (business logic via use cases)
- Data layer (repositories and data sources)
- DI module (dependency injection)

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
| 📂 feature_subscriptions (Premium Features) | ❌ No | Monetization module needed for all users to access premium features. |
| 📂 feature_cloud_backup (Cloud Backup & Sync) | ✅ Yes | Heavy cloud operations, only needed for premium users. |
| 📂 feature_ocr_scanning (Receipt Scanning - AI/ML) | ✅ Yes | AI-heavy module, should be downloaded only when needed. |

This modular structure optimizes the initial download size while ensuring that core functionality is immediately available. Dynamic feature modules are downloaded on-demand to improve the user experience.

## Feature Modules

### App Module
The central entry point for the application that orchestrates navigation between features.

**Key Components:**
- `MainActivity`: Main entry point of the application
- `AppNavigation`: Handles navigation between feature modules
- `di/`: Dependency injection for the app module
- `navigation/`: Global navigation setup between features
- `utils/`: Common utility functions

### Core Module
Provides shared functionality used across multiple feature modules.

**Key Components:**
- `base/`: Base classes for ViewModel, Repository, and UI State
- `network/`: API service implementation with Retrofit/Ktor
- `database/`: Room database configuration and DAOs
- `repository/`: Shared repositories used by multiple features
- `analytics/`: Firebase Analytics wrapper
- `crashlytics/`: Firebase Crashlytics wrapper
- `remote_config/`: Firebase Remote Config implementation
- `di/`: Hilt dependency injection for core components
- `utils/`: Shared utility classes

### Feature Home
The main dashboard that provides an overview of the user's financial situation.

**Key Components:**
- `ui/`: React components for home dashboard
- `viewmodel/`: HomeViewModel that manages UI state and calls use cases
- `domain/`: Business logic use cases (get summaries, recent transactions)
- `data/`: Repository implementation that fetches data from database/API
- `di/`: Dependency injection for the home module

### Feature Expenses
Manages expense tracking, categorization, and budgeting.

**Key Components:**
- `ui/`: Expense screens (list view, add expense, expense details)
- `viewmodel/`: ExpenseViewModel that manages expense-related UI state
- `domain/`: Business logic for expense management (add, edit, delete expenses)
- `data/`: Repository that handles expense data persistence
- `di/`: Dependency injection for the expenses module

### Feature Reports
Provides visual insights and analytics based on user's financial data. Implemented as a dynamic feature module to optimize initial app size.

**Key Components:**
- `ui/`: Report screens with various chart visualizations
- `viewmodel/`: ReportsViewModel that prepares data for visualization
- `domain/`: Business logic for generating insights and reports
- `data/`: Repository that fetches and processes financial data
- `di/`: Dependency injection for the reports module

### Feature Cloud Backup
Provides secure cloud backup and synchronization of user data. Implemented as a dynamic feature module as it's primarily for premium users.

**Key Components:**
- `ui/`: Backup control screens and restoration interfaces
- `viewmodel/`: BackupViewModel for managing backup operations
- `domain/`: Encryption and backup orchestration
- `data/`: Cloud storage integration
- `di/`: Dependency injection for the backup module

### Feature Auth
Manages user authentication, registration, and profile management.

**Key Components:**
- `ui/`: Authentication screens (login, signup, OTP verification)
- `viewmodel/`: AuthViewModel for handling authentication state
- `domain/`: Authentication use cases (login, register, password reset)
- `data/`: Firebase Auth integration and user data storage
- `di/`: Dependency injection for the auth module

### Feature Settings
Allows users to customize preferences and manage their account.

**Key Components:**
- `ui/`: Settings screens (preferences, profile, notifications)
- `viewmodel/`: SettingsViewModel for managing user preferences
- `domain/`: Use cases for saving and retrieving user preferences
- `data/`: Repository for persisting settings
- `di/`: Dependency injection for the settings module

### Feature Subscriptions
Handles premium features and subscription management.

**Key Components:**
- `ui/`: Subscription screens (plans, payment, benefits)
- `viewmodel/`: SubscriptionViewModel that manages subscription state
- `domain/`: Business logic for subscription verification
- `data/`: Repository that interfaces with Google Play Billing
- `di/`: Dependency injection for the subscriptions module

### Feature OCR Scanning
Implements receipt and bill scanning capabilities using AI/ML. Implemented as a dynamic feature module due to its size and specialized functionality.

**Key Components:**
- `ui/`: Receipt scanning UI and result displays
- `viewmodel/`: OCRViewModel that processes scan results
- `domain/`: OCR processing and text extraction
- `data/`: ML models and data processing
- `di/`: Dependency injection for the OCR module

## User Flows

### 1. Authentication Flow
- User opens the application and is prompted to log in
- Enters mobile phone number 
- Receives and enters OTP verification code
- Upon successful verification, proceeds to onboarding or dashboard

### 2. Onboarding Flow
- New user selects currency preference
- Sets up security preferences
- Completes profile information (name, email, profile photo)
- Gets introduced to core features
- Redirected to dashboard upon completion

### 3. Expense Tracking Flow
- User manually enters expense details
- Categorizes expenses
- Views updated spending charts and budgets
- Receives notifications about budget limits
- Free users: Limited to 10 expenses before hitting paywall

### 4. Budget Management Flow
- User creates budget categories
- Sets spending limits per category
- Monitors spending against budgets
- Receives alerts when approaching budget limits
- Free users: Limited to 3 budget categories before hitting paywall

### 5. Ad-Based Unlock Flow
- User attempts to access a premium feature (e.g., 4th budget category)
- System shows an "Unlock with Ad" option
- User views a short advertisement (5-10 seconds)
- Feature is temporarily unlocked
- After reaching daily ad limit, user is encouraged to upgrade

### 6. Subscription Flow
- User explores subscription options (Monthly/Annual/Lifetime)
- Reviews feature comparisons
- Makes payment
- Gets immediate access to all premium features
- Option to use referral codes for discounts

## Feature Details

### Authentication & User Management

#### Phone-Based Authentication
- Secure login via mobile number
- OTP verification system
- Session management
- Persistent login with local storage

#### User Profile Management
- Name and photo customization
- Email address management
- Profile completion tracking
- Avatar display throughout app

### Core Features (Free & Premium)

#### Expense Tracking
- Manual expense entry with date, amount, category, and notes
- Support for recurring expenses
- Transaction history with search and filtering
- Basic spending insights

#### Budget Management
- Category-based budget creation
- Visual progress tracking
- Alerts when approaching or exceeding limits
- Monthly budget summaries

#### Dashboard
- Overview of current month's spending
- Budget status visualization
- Recent transactions
- Quick add expense functionality

### Premium-Only Features

#### Advanced Reports & Insights
- Detailed spending breakdowns
- Month-to-month comparisons
- Trend analysis
- Exportable reports in various formats

#### Cloud Backup & Sync
- Secure cloud storage for financial data
- Automatic data synchronization between devices
- Version history for data restoration
- Encrypted storage for enhanced security

#### Receipt & Bill Scanning
- OCR technology to extract expense information
- Automatic categorization based on merchants
- Digital receipt storage

#### Unlimited Usage
- No limitations on budget categories
- Unlimited expense entries
- Extended transaction history

#### Additional Premium Features
- Multi-currency support
- Custom categories and tags
- Advanced security features
- Ad-free experience

### Ad-Based Unlock Features

#### Temporary Premium Access
- Watch ads to unlock specific premium features for a limited time
- Daily limit of 3 ad unlocks to encourage subscription

#### Unlockable Features
- Additional budget categories
- Additional expense entries
- One-time report generation
- 24-hour access to specific premium features

## Monetization Strategy

### Free Tier
- Core features with limitations
- Ad-supported experience
- Feature caps: 3 budget categories, 10 expenses, 3 recurring expenses
- Ad-based unlocks to experience premium features

### Premium Subscription Plans
1. **Monthly Plan ($2.99/month)**
   - All premium features
   - Billed monthly
   - Cancel anytime

2. **Annual Plan ($19.99/year)**
   - All premium features
   - 45% savings compared to monthly
   - Billed annually

3. **Lifetime Plan ($39.99)**
   - One-time payment
   - All current and future premium features
   - Never pay again

### Microtransactions
- One-time purchases for specific premium features
- Options include:
  - Receipt Scanning ($4.99)
  - Multi-Currency Support ($3.99)
  - Custom Reports & Insights ($5.99)

### Referral Program
- Users get a unique referral code
- When friends subscribe using their code:
  - Referrer gets 1 month free
  - New user gets 50% off their first month

### Ad Strategy
- Banner ads on dashboard for free users
- Interstitial ads for certain actions
- Rewarded ads for feature unlocks
- Daily cap on ad-based unlocks
- Non-intrusive placement to maintain user experience

## Technical Architecture

### Frontend Structure
- React with TypeScript for type safety
- Tailwind CSS for styling
- shadcn/ui for consistent UI components
- Framer Motion for animations
- Recharts for data visualization

### Authentication Implementation
- Phone input validation with error handling
- OTP verification with secure storage
- Context-based auth state management
- Protected routes with authentication checks
- Profile completion enforcement

### State Management
- React context for global state
- Local storage for persistence across sessions
- Custom hooks for reusable logic

### Data Model

#### User
- Personal details (name, email)
- Profile photo
- Phone number
- Subscription status
- Preferences (currency, date format, etc.)
- Referral code

#### Expense
- Amount, date, category
- Notes, payment method
- Recurring status

#### Budget
- Category
- Amount limit
- Period (monthly, weekly, etc.)
- Current spending

#### Subscription
- Plan type
- Payment status
- Expiration date
- Payment method

### Feature Implementation Notes

#### Ad-Based Unlocks
The system tracks:
- Number of ad views per day
- Type of features unlocked through ads
- Total unlocked items per category

#### Subscription Management
- Trial period management (7 days)
- Subscription status verification
- Premium feature access control

#### Data Persistence
- All data stored in local storage
- In a production environment, this would be:
  - User data in secure database
  - Transactions encrypted and backed up
  - Subscription status verified with payment provider

## Data Export & Backup

### Export Options
SpendWise provides comprehensive data export capabilities to give users control over their financial data:

#### Export Formats
- **PDF**: Professional-looking documents for expenses and budgets reports
- **CSV**: Spreadsheet format compatible with Excel, Google Sheets, and other data analysis tools
- **JSON**: Complete data backup for all app information

#### Exportable Data Types
- **Expenses**: Export transaction history with date, amount, category, and notes
- **Budgets**: Export budget categories, limits, and current spending
- **Recurring Expenses**: Export scheduled payments with frequency and payment details
- **Savings Goals**: Export savings targets, progress, and projected dates

### Backup & Restore
SpendWise ensures users never lose their financial data with robust backup options:

#### Local Backup
- Create complete JSON backups of all app data
- Restore from previously created backups
- Encrypted data format for security

#### Cloud Backup (Premium Feature)
- Secure backup to Google Cloud
- Automatic encryption of sensitive financial data
- Easy restoration from any device
- Version history for multiple restore points

## Authentication Flow

### User Authentication Process
1. **Phone Number Entry**
   - User enters phone number
   - System validates format
   - Sends OTP to provided number

2. **OTP Verification**
   - User enters received OTP
   - System verifies code
   - Creates authenticated session

3. **Profile Completion Check**
   - System checks if user has completed profile
   - If new user or incomplete profile, redirects to profile setup
   - Otherwise, proceeds to dashboard

4. **Profile Setup**
   - User enters name
   - Uploads profile photo (optional)
   - Provides email (optional)
   - Saves preferences

5. **Security**
   - User session maintained in local storage
   - Protected routes prevent unauthorized access
   - Logout functionality clears session data
