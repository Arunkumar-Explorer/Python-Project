# AI-Powered Personal Finance Analytics Platform

A sophisticated full-stack financial management application featuring real-time analytics, AI-powered insights, and intelligent spending predictions. Built with modern web technologies and designed for production use.

## Key Features

### Core Functionality
- **Real-time Transaction Tracking** - Add, categorize, and monitor income/expense transactions with detailed metadata
- **AI-Powered Insights** - Machine learning algorithms analyze spending patterns and generate personalized recommendations
- **Smart Analytics Dashboard** - Interactive visualizations showing spending trends, category breakdowns, and cash flow analysis
- **Financial Goal Tracking** - Set and monitor savings, investment, and debt payoff goals with progress tracking
- **Predictive Analytics** - Forecast future spending patterns based on historical data
- **Anomaly Detection** - Automatically identify unusual spending behaviors
- **Budget Management** - Set category-based budgets with customizable alert thresholds

### Technical Highlights
- **Secure Authentication** - Email/password authentication with Supabase Auth
- **Row Level Security** - Database-level security ensuring users only access their own data
- **Edge Functions** - Serverless functions for AI processing and analytics
- **Responsive Design** - Beautiful, mobile-first UI built with Tailwind CSS
- **Type Safety** - Full TypeScript implementation across frontend and backend
- **Real-time Updates** - Live data synchronization using Supabase real-time subscriptions
- **Performance Optimized** - Efficient database queries with proper indexing

## Technology Stack

### Frontend
- **React 18** - Modern React with hooks and functional components
- **TypeScript** - Type-safe development
- **Vite** - Lightning-fast build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **Lucide React** - Beautiful, consistent icon system

### Backend
- **Supabase** - PostgreSQL database with real-time capabilities
- **Edge Functions** - TypeScript-based serverless functions
- **Row Level Security** - PostgreSQL RLS for data security
- **Database Migrations** - Version-controlled schema management

## Architecture

### Database Schema

**users_profile** - Extended user information
- Profile settings, currency preferences, budget targets

**transactions** - Financial transactions
- Amount, type, category, date, merchant, payment method, recurring flag, tags

**categories** - Transaction categorization
- Name, type (income/expense), color, icon, budget limits

**ai_insights** - AI-generated recommendations
- Insight type, priority, confidence score, impact amount, expiration

**budgets** - Category-based budget management
- Amount, period, date ranges, alert thresholds

**financial_goals** - Goal tracking
- Target amount, current progress, deadline, category, completion status

### AI Analytics Engine

The platform includes two sophisticated edge functions:

1. **generate-ai-insights** - Analyzes transaction patterns to generate:
   - Spending pattern identification
   - Savings opportunities
   - Anomaly detection
   - Predictive forecasts
   - Budget recommendations

2. **analyze-spending-trends** - Provides comprehensive analytics:
   - Daily/monthly spending trends
   - Category-wise breakdown
   - Cash flow analysis
   - Transaction velocity metrics
   - Top spending patterns

## Project Structure

```
├── src/
│   ├── components/         # React components
│   │   ├── Auth.tsx       # Authentication UI
│   │   ├── Dashboard.tsx  # Main dashboard
│   │   ├── TransactionForm.tsx
│   │   ├── TransactionList.tsx
│   │   ├── InsightCard.tsx
│   │   ├── CategoryChart.tsx
│   │   └── GoalCard.tsx
│   ├── contexts/          # React context providers
│   │   └── AuthContext.tsx
│   ├── lib/              # Utilities and configuration
│   │   └── supabase.ts   # Supabase client and types
│   ├── App.tsx           # Root component
│   └── main.tsx          # Application entry point
├── supabase/
│   └── functions/        # Edge functions
│       ├── generate-ai-insights/
│       └── analyze-spending-trends/
└── README.md
```

## Setup Instructions

### Prerequisites
- Node.js 18+ and npm
- Supabase account
- Git

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd ai-finance-platform
```

2. Install dependencies:
```bash
npm install
```

3. Configure Supabase:
   - Create a new Supabase project at https://supabase.com
   - Get your project URL and anon key from Settings > API
   - Create `.env` file in project root:
```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

4. Database is already set up with:
   - Complete schema with all tables
   - Row Level Security policies
   - Performance indexes
   - Default categories

5. Edge functions are deployed and ready to use

6. Start development server:
```bash
npm run dev
```

## Usage Guide

### Getting Started
1. Create an account using email/password
2. Add your first transaction using the "Add Transaction" button
3. Generate AI insights by clicking "Generate Insights" in the navbar
4. View analytics and spending trends on the dashboard
5. Set financial goals to track your progress

### Key Workflows

**Adding Transactions**
- Click "Add Transaction"
- Select income or expense type
- Enter amount, category, date, and description
- Mark as recurring if applicable
- Submit to track the transaction

**Viewing Insights**
- AI insights appear automatically on the dashboard
- Color-coded by priority (high/medium/low)
- Shows confidence score and potential impact
- Updated when you click "Generate Insights"

**Tracking Goals**
- Goals show progress percentage
- Days remaining until deadline
- Amount needed to reach target
- Color-coded by category type

## AI Insights Explained

The platform generates four types of insights:

1. **Spending Patterns** - Identifies your largest expense categories and spending habits
2. **Saving Opportunities** - Suggests areas where you can reduce spending or improve savings rate
3. **Anomalies** - Alerts you to unusual spending that deviates from normal patterns
4. **Predictions** - Forecasts recurring expenses and upcoming financial obligations

Each insight includes:
- Priority level (high/medium/low)
- Confidence score (0-100%)
- Potential financial impact
- Actionable recommendations

## Security Features

- **Authentication** - Secure email/password authentication with Supabase Auth
- **Row Level Security** - Users can only access their own financial data
- **Data Encryption** - All data encrypted at rest and in transit
- **Input Validation** - Client and server-side validation
- **SQL Injection Protection** - Parameterized queries prevent SQL injection
- **XSS Protection** - React's built-in XSS prevention

## Performance Optimizations

- Database indexes on frequently queried columns
- Efficient aggregation queries in edge functions
- React component memoization where appropriate
- Lazy loading of transaction lists
- Optimized bundle size with Vite
- CDN-served static assets

## Resume Highlights

This project demonstrates expertise in:

✅ **Full-Stack Development** - Complete application from database to UI
✅ **AI/ML Integration** - Custom analytics algorithms for pattern recognition
✅ **Modern React** - Hooks, context, TypeScript, and best practices
✅ **Database Design** - Normalized schema, indexes, and RLS
✅ **API Development** - RESTful edge functions with authentication
✅ **Security** - Authentication, authorization, and data protection
✅ **UI/UX Design** - Responsive, accessible, and beautiful interfaces
✅ **DevOps** - Build optimization, deployment, and version control
✅ **Code Quality** - TypeScript, linting, and consistent patterns
✅ **Real-time Features** - Live data synchronization
✅ **Cloud Services** - Supabase, edge functions, and serverless architecture

## Future Enhancements

- Export financial reports to PDF/CSV
- Bank account integration via Plaid
- Multi-currency support
- Collaborative budgets for families
- Mobile app (React Native)
- Advanced ML models for predictions
- Investment portfolio tracking
- Bill reminders and notifications
- Data visualization improvements
- Social features for accountability

## License

MIT License - feel free to use for your portfolio or resume

## Contact

Built as a portfolio project demonstrating modern full-stack development skills. Perfect for showcasing expertise in React, TypeScript, Supabase, AI integration, and production-ready application development.

---

**Note**: This is a fully functional application ready for production deployment. All features are implemented and tested.
