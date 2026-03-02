Project Sunrise: Complete Ecosystem PRD
Version: 2.0 (Full Stack: Website + Admin) Date: February 2026 Stack: Next.js 14+ (App Router), Tailwind CSS, Supabase (Database)

1. Executive Summary
Project Sunrise is a dual-interface platform designed to bridge the gap between African youth in the diaspora and clinical health services.

Public Interface: A culturally safe, warm, and inviting landing page with an automated intake chatbot.

Staff Interface (Admin): A secure dashboard for care coordinators to review intakes, read chat transcripts, and manage case status.

2. Design System
Theme: "Morning Sun" - Warm, optimistic, non-clinical.

Colors:

Primary: #FFBF3F (Sunrise Yellow)

Secondary: #1a1100 (Soft Black)

Admin Accent: #ea580c (Orange for actions)

Assets:

Hero Image: /assets/african-youth.jpg

Partner Logos: /assets/partners/[filename]

Logo: /assets/logo.png

3. Component A: Public Website (The Front Door)
3.1 Visuals & Layout
Hero Section: High-impact text + specific African Youth hero image. No abstract CSS shapes.

Service Pillars: 6 interactive cards. Click-to-expand interaction revealing legislative frameworks (VACAP/MARAM).

Partners: Grid of logos pointing to /assets/partners/.

3.2 The Intake Chatbot
Mechanism: Floating widget (bottom-right).

Phase 1 (Identification): Collect Name, Phone, Region.

Constraint: Region must be sent as lowercase (metro, west, north) to match DB Enum.

Phase 2 (Triage):

Logic: State-aware AI. If user confirms ("Yes"), bot yields floor ("Go ahead"). If user denies ("No"), bot closes session.

Keywords: Specific responses for "sad", "police", "drugs".

4. Component B: Admin Portal (The Back Office)
4.1 Access Control
Route: /login & /admin.

Security: Simple password gate (MVP) or Supabase Auth. Access restricted to Staff.

4.2 Dashboard (/admin/dashboard)
Kanban/List View: Display all intake records from Supabase clients table.

Columns/Data: Client Name, Phone, Region, Date, Status.

Filters: Filter by Region (Metro/Regional).

4.3 Case View (/admin/client/[id])
Transcript Viewer: Read-only view of the JSON chat history.

Actions:

"Mark as Contacted" (Updates status).

"Archive Case".

"Click to Call" (activates tel: link).

5. Data Schema (Supabase)
Table: clients

id (uuid, primary key)

created_at (timestamp)

first_name (text)

last_name (text)

phone (text)

region (enum: 'metro', 'west', 'north')

status (text: 'new', 'contacted', 'closed')

transcript (jsonb array)