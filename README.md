# StreetFix

StreetFix is a React Native / Expo app for reporting and tracking community infrastructure issues.

## Included
- Supabase email sign-up and sign-in
- Native tab navigation
- Report submission with category, description, street/LGA and device location
- Personal report history and status display
- Supabase Row Level Security migration
- EAS Android APK build profile

## Configure
1. Copy .env.example to .env.
2. Confirm the Supabase URL and publishable key match the StreetFix Supabase project.
3. Ensure the reports table and its RLS policies are present in Supabase. The migration in supabase/migrations provides the core schema for a fresh database; do not rerun it over an already configured schema without checking existing policies first.
4. Install dependencies with npm install.
5. Start the app with npx expo start.

## Build an APK
Install EAS CLI and authenticate with Expo, then run:
eas build --platform android --profile preview

The preview profile is configured for an installable APK. The build must still be run and tested on a physical Android device.

## Security
Only the Supabase publishable key is used by the mobile client. Never place a Supabase service-role key in the app.
