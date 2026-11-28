# CampusFlow – final project files

## What was corrected
- Added working Supabase registration (including password confirmation) and password show/hide.
- Login now validates the role against the Supabase `profiles` record.
- Added protected dashboards: Student, Faculty, Technician and Admin.
- Replaced browser-only report storage with Supabase database operations so reports are shared between accounts.
- Student can submit and view their own reports.
- Faculty can view reports and update status.
- Technician has a dashboard showing reports assigned to their full name and can update status.
- Admin can view all reports, assign a technician by full name, update status, delete reports, and view registered profiles.
- Added `SUPABASE_SETUP.sql` to create the required tables, signup trigger and Row Level Security policies.
- Converted dashboard scripts to ES modules and checked JavaScript syntax and dashboard element references.

## Required setup before demo/submission
1. Open your Supabase project → SQL Editor.
2. Run the complete contents of `SUPABASE_SETUP.sql`.
3. Confirm `supabase.js` contains your project's URL and **publishable/anon key**. Never put a `service_role` key in browser code.
4. Register an account for each role you need to demonstrate (Student, Faculty, Technician).
5. Register the intended admin account as a normal account, then run this in Supabase SQL Editor, replacing the email:
   `update public.profiles set role='Admin' where email='YOUR_ADMIN_EMAIL';`
6. Sign out and sign back in as Admin.
7. If email confirmation is enabled in Supabase Authentication, open the verification email before logging in.
8. Serve the folder through a local web server (do not open HTML files using `file://`, because browser modules may be blocked). In VS Code use Live Server, or run `python -m http.server 5500` in this folder and open `http://localhost:5500`.

## Demo test order
- Register and log in as Student → submit an issue → confirm it appears under My Reports.
- Log in as Faculty → confirm the same report appears → change Pending to In Progress.
- Log in as Admin → confirm updated status appears → assign the report to the exact full name of a registered Technician.
- Log in as that Technician → confirm the assigned report appears → mark it Resolved.
- Log in as Admin → confirm Resolved count updates → test filters and delete only a test report.
- Log out and try opening a dashboard URL directly; it should redirect to login.

## Important limitations / honest notes
- The Admin account must be promoted manually in Supabase as described above; public registration deliberately does not offer an Admin role.
- Admin user directory is read-only. Creating/deleting Auth accounts securely requires a trusted server/Edge Function and must not be done using a service-role key in frontend JavaScript.
- Technician assignment matches the Technician profile's exact `full_name`; enter the same spelling in Admin.
- JavaScript syntax and page element references were checked locally. A live end-to-end test still requires your Supabase project to have the SQL applied, email settings configured, and valid accounts.
- The existing Supabase project URL/key were retained from your uploaded `supabase.js`.
