# Supabase Scripts

All Supabase SQL scripts are stored here and organized by purpose.

## Folder Structure

```
supabase/
├── migrations/     # Database schema and initial setup
├── fixes/          # Bug fixes and corrections
└── README.md       # This file
```

## How to Run Scripts

1. Go to **Supabase Dashboard** → Your Project
2. Click **"SQL Editor"** in the left sidebar
3. Click **"New Query"**
4. Open the SQL file from this folder
5. Copy the entire content
6. Paste into Supabase SQL Editor
7. Click **"Run"**
8. Wait for "Success!" message

## Migration Files

### 001_initial_schema.sql
- Initial database setup
- Creates all tables: properties, tenants, financials, insurance, appliances, owners, property_owners
- Enables RLS on all tables
- Creates indexes for performance
- **Run this ONCE when setting up the project**

## Important Notes

- Always backup your data before running migrations
- Test in a development environment first if possible
- Check the success message after each script runs
- If a script fails, check the error message and fix it before retrying
