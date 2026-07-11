# KeyMeetsDoor

A rental property management portal for owners. Built with React + Supabase.

## Screens

1. **Properties List** — Home screen. All properties with tenant name, email, phone. Search, filter (All/Occupied/Vacant), add new property.
2. **Property Overview** — Detail view with hero image, tenant info, rent card, financials (mortgage, taxes, HOA).
3. **Property Documents** — Insurance details, appliance warranties with expiry tracking, lease with progress bar.
4. **Property Payments** — Month-by-month rent history grouped by year. Paid/Late/Upcoming status per month.

## Tech Stack

- **Frontend:** React 18 + Vite + React Router
- **Backend:** Supabase (Postgres + Auth + Row Level Security)
- **Fonts:** Fraunces (display), Geist (body), Geist Mono (numerals)
- **Icons:** Lucide React

## Getting Started

### 1. Clone & install

```bash
cd KeyMeetsDoor
npm install
```

### 2. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Go to the SQL Editor and run the full schema:

```
src/supabase/schema.sql
```

This creates all tables (owners, properties, tenants, financials, insurance, appliances, payments) with Row Level Security policies.

### 3. Configure environment

```bash
cp .env.example .env
```

Fill in your Supabase project URL and anon key (found in Settings → API).

### 4. Run

```bash
npm run dev
```

Opens at `http://localhost:3000`. On desktop it renders inside a phone-sized frame; on mobile it goes full-width.

### 5. Create your first account

1. Sign up through the app's login screen
2. Uncomment and run the seed data in `schema.sql` (replace `YOUR_USER_UUID` with your auth user ID from the Supabase dashboard → Authentication → Users)

## Project Structure

```
KeyMeetsDoor/
├── index.html
├── package.json
├── vite.config.js
├── .env.example
├── src/
│   ├── main.jsx              # Entry point
│   ├── App.jsx                # Router + auth guard
│   ├── index.css              # Design tokens + global styles
│   │
│   ├── lib/
│   │   └── supabase.js        # Supabase client init
│   │
│   ├── context/
│   │   └── AuthContext.jsx     # Auth state + sign in/up/out
│   │
│   ├── hooks/
│   │   ├── useProperties.js   # Fetch all properties + counts
│   │   ├── useProperty.js     # Fetch single property + related data
│   │   └── usePayments.js     # Fetch payments grouped by year
│   │
│   ├── components/
│   │   ├── TabBar.jsx          # Bottom navigation
│   │   ├── TopNav.jsx          # Back + title + menu
│   │   ├── SubTabs.jsx         # Overview / Documents / Payments
│   │   ├── SearchBar.jsx       # Search input
│   │   ├── FilterChips.jsx     # All / Occupied / Vacant
│   │   ├── PropertyCard.jsx    # Card in the list
│   │   ├── FAB.jsx             # Floating add button
│   │   ├── HeroImage.jsx       # SVG brownstone illustration
│   │   ├── DetailComponents.jsx # TenantStrip, RentCard, FinancialRow
│   │   ├── DocumentComponents.jsx # InsuranceCard, WarrantyCard, LeaseCard
│   │   └── PaymentComponents.jsx  # YearPicker, YearHeader, MonthRow
│   │
│   ├── pages/
│   │   ├── Login.jsx           # Sign in / sign up
│   │   ├── PropertiesList.jsx  # Home screen (Tab 1)
│   │   ├── PropertyDetail.jsx  # Layout with sub-routing
│   │   ├── PropertyOverview.jsx # Overview sub-tab
│   │   ├── PropertyDocuments.jsx # Documents sub-tab
│   │   ├── PropertyPayments.jsx # Payments sub-tab
│   │   └── AddProperty.jsx     # Add property form
│   │
│   └── supabase/
│       └── schema.sql          # Full database schema + seed data
```

## Design Tokens

| Token | Value | Usage |
|---|---|---|
| `--cream` | `#F1EAD9` | Page background |
| `--paper` | `#FBF7EE` | App shell background |
| `--ink` | `#1F1A14` | Primary text |
| `--terracotta` | `#B54A2C` | Accent (buttons, badges, links) |
| `--forest` | `#4F6B3A` | Success / occupied status |
| `--amber` | `#C97D1F` | Warning / late status |

## Database Schema

- **owners** — extends Supabase auth; name, email, phone, avatar
- **properties** — address, type, beds/baths/sqft, linked to owner
- **tenants** — name, contact, lease dates, rent, linked to property
- **financials** — mortgage, taxes, HOA per property (1:1)
- **insurance** — provider, policy, coverage, renewal per property
- **appliances** — name, brand, model, warranty expiry per property
- **payments** — amount, due/paid date, status per property per month

All tables have Row Level Security: owners can only see their own data.

## License

Private — not open source.
