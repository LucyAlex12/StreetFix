# StreetFix — Native Mobile App

StreetFix is a React Native + Expo mobile app for reporting and tracking community infrastructure issues.

## Features
- Email/password authentication with Supabase
- Create reports for potholes, waste, drainage, street lights, water/pipe issues, road damage and other issues
- Attach report photos and capture GPS coordinates
- Store report records and private photos in Supabase
- View personal reports and report status history
- Realtime report status updates
- Admin workflow for reviewing and updating report statuses

## Setup
1. Install Node.js (LTS) and the Expo tooling.
2. Copy `.env.example` to `.env`.
3. Set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
4. Apply the SQL migration in `supabase/migrations/` to the linked Supabase project.
5. Run `npm install`, then `npx expo start`.

See `ADMIN_SETUP.md` for securely assigning admin access.

## Important
Never put a Supabase service-role key in the mobile app. The publishable key is intended for client use; access is enforced by Row Level Security.
