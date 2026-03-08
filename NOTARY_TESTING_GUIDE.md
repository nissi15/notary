# Notary User Testing Guide

> **Purpose:** This guide puts you in the shoes of a Rwandan notary using Notare. Follow these scenarios end-to-end to test every feature and validate the full UI. Each scenario represents a real workflow a notary would perform daily.

---

## Persona: Maître Jean-Claude Habimana

- **Role:** Private notary based in Kigali (Gasabo district)
- **Office:** Cabinet Habimana — 2 clerks, ~40 cases/month
- **License:** NOT/KG/2024/0087
- **Common work:** Land sales, powers of attorney, company formations, affidavits

---

## Scenario 1: First-Time Setup (Registration & Login)

### 1.1 — Register a new notary office

1. Visit the landing page (`/`)
2. Click **"Get Started Free"**
3. Fill in:
   - Full Name: `Jean-Claude Habimana`
   - Office Name: `Cabinet Habimana`
   - License Number: `NOT/KG/2024/0087`
   - Phone: `+250 788 123 456`
   - Notary Type: **Private**
   - Email: `jc.habimana@gmail.com`
   - Password: `Notare2024!`
4. Click **Create Account**
5. **Verify:** Redirected to login page

### 1.2 — Log in

1. Enter email and password from above
2. Click **Sign In**
3. **Verify:** Dashboard loads with greeting ("Good morning/afternoon/evening, Jean-Claude")
4. **Verify:** Sidebar shows "NOTARE" logo, "Rwanda Digital Notary" tagline
5. **Verify:** All nav items visible: Dashboard, Cases, Clients, Templates, Billing, Reports, Settings

### 1.3 — Configure office settings

1. Navigate to **Settings**
2. Under **Office** tab:
   - Verify license number is read-only
   - Set Province: `Kigali City`
   - Set District: `Gasabo`
   - Set Street Address: `KG 5 Ave, Kimihurura`
   - Save
3. Under **Profile** tab:
   - Change language to **Français** — verify entire UI switches
   - Change back to **English**
   - Save profile
4. Under **Security** tab:
   - Test password change validation (mismatched passwords should show error)

---

## Scenario 2: Onboarding Clients

### 2.1 — Register an individual client

1. Go to **Clients** → **Add New Client**
2. Select type: **Individual**
3. Fill in:
   - Full Name: `Jean-Pierre Habimana`
   - National ID: `1198580012345678` (16 digits)
   - Phone: `+250 788 456 789`
   - Email: `jphabimana@gmail.com`
   - Address: `KG 221 St, Remera, Kigali`
4. Click **Save Client**
5. **Verify:** Redirected to client detail page with all info displayed

### 2.2 — Register a company client

1. Go to **Clients** → **Add New Client**
2. Select type: **Company**
3. Fill in:
   - Company Name: `INYANGE Industries Ltd`
   - TIN Number: `123456789`
   - Representative Name: `Patrick Nzeyimana`
   - Phone: `+250 788 000 111`
   - Email: `legal@inyange.rw`
4. Save and verify

### 2.3 — Register a foreign client

1. Go to **Clients** → **Add New Client**
2. Select type: **Foreigner**
3. Fill in:
   - Full Name: `Sophie Durand`
   - Nationality: `French`
   - Phone: `+33 6 12 34 56 78`
   - Email: `sophie.durand@mail.fr`
4. Save and verify

### 2.4 — Test client validations

1. Try creating another individual with the same National ID `1198580012345678`
   - **Expected:** Duplicate warning appears
2. Try entering a 15-digit National ID
   - **Expected:** Validation error ("must be exactly 16 digits")
3. **Verify:** Client list shows all 3 clients with correct type badges
4. **Verify:** Search works (search "INYANGE", then "Sophie")
5. **Verify:** Filter by type works (Individuals, Companies, Foreigners)

---

## Scenario 3: Creating Cases (Full Lifecycle)

### 3.1 — Land sale (Acte de vente)

1. Go to **Cases** → **Add New Case**
2. **Step 1 — Client:** Search "Jean-Pierre", select him
3. **Step 2 — Service:** Select **Deed of Sale** (Acte de vente)
4. **Step 3 — Details:**
   - Title: `Sale of Plot KG 221/45 Remera`
   - Description: `Transfer of residential plot from seller to buyer, 450 sqm`
   - Property Value: `35000000` (RWF 35M)
   - Due Date: pick a date 2 weeks from now
5. **Step 4 — Review:**
   - **Verify:** Base fee calculated correctly from presidential order schedule
   - **Verify:** 30% private notary premium is shown (since Jean-Claude is private)
   - **Verify:** Total fee = Base + Premium
   - **Verify:** Checklist items shown for "acte_de_vente"
6. Click **Create Case**
7. **Verify:** Redirected to case detail, status = "New"

### 3.2 — Power of Attorney

1. Create new case for **INYANGE Industries Ltd**
2. Service: **Power of Attorney** (Procuration)
3. Title: `General Power of Attorney — Patrick Nzeyimana`
4. No property value needed
5. Create and verify

### 3.3 — Affidavit for foreign client

1. Create new case for **Sophie Durand**
2. Service: **Affidavit**
3. Title: `Sworn Statement — Property Ownership Abroad`
4. Create and verify

---

## Scenario 4: Processing a Case (Status Transitions)

> Use the land sale case from Scenario 3.1

### 4.1 — New → Documents Pending

1. Open the land sale case
2. Click the status transition button to move to **Documents Pending**
3. **Verify:** Status badge changes to amber "Documents Pending"
4. **Verify:** Timeline tab shows the transition event

### 4.2 — Upload documents

1. In the **Documents** tab:
   - Upload a PDF: `land_title.pdf` (any test PDF under 10MB)
   - Upload a JPEG: `id_copy.jpg`
2. **Verify:** Documents appear in the table with name, type, size, date
3. Try uploading a file > 10MB → **Expected:** Error message
4. Try uploading a `.exe` file → **Expected:** Error ("Only PDF, JPEG, PNG, and DOCX files are allowed")

### 4.3 — Complete the checklist

1. In the **Overview** tab, find the checklist section
2. Toggle each checklist item to completed
3. **Verify:** Progress bar updates as items are checked
4. **Verify:** All items must be completed before next transition

### 4.4 — Documents Pending → Under Review

1. Advance status to **Under Review**
2. **Verify:** Status changes to blue "Under Review"

### 4.5 — Under Review → Ready to Sign

1. Try to advance to **Ready to Sign** without completing all checklist items
   - **Expected:** Error message about incomplete checklist
2. Complete all remaining checklist items
3. Advance to **Ready to Sign**
4. **Verify:** Purple badge shown

### 4.6 — Mark document as final

1. In Documents tab, click the checkmark icon on `land_title.pdf` to mark as final
2. **Verify:** Icon changes to indicate final status

### 4.7 — Ready to Sign → Signed

1. Try to advance to **Signed** without any final document
   - **Expected:** Error about needing at least one final document
2. With a final document present, advance to **Signed**
3. **Verify:** Green "Signed" badge
4. Mark a document as "signed" using the sign icon

### 4.8 — Signed → Archived

1. Advance to **Archived**
2. **Verify:** Gray "Archived" badge, no further transitions available

### 4.9 — Test backward transitions

1. Create a new test case, advance to "Under Review"
2. Move it back to "Documents Pending"
3. **Verify:** Backward transition works per the allowed flow

---

## Scenario 5: Billing & Payments

### 5.1 — Record payment for the land sale case

1. Open the land sale case → **Fees** tab
2. **Verify:** Fee breakdown shows base fee + 30% premium
3. **Verify:** Status shows "Unpaid"
4. Select payment method: **Mobile Money**
5. Enter reference: `MOMO-2026-987654`
6. Submit payment
7. **Verify:** Status changes to "Paid", method and reference displayed

### 5.2 — Billing overview

1. Navigate to **Billing**
2. **Verify:** KPI cards show:
   - Total Billed (sum of all case fees)
   - Collected (paid fees only)
   - Outstanding (unpaid fees)
   - Mobile Money total
3. Filter by **Paid** → only paid cases shown
4. Filter by **Unpaid** → only unpaid cases shown
5. Search by case reference (e.g., "NOT/2026")
6. Click **Export CSV** and verify download

---

## Scenario 6: Templates & Documents

### 6.1 — Browse templates

1. Navigate to **Templates**
2. **Verify:** 6 templates displayed with correct categories
3. Filter by **Property** → Land Sale Agreement + Vehicle Sale Agreement
4. Filter by **Business** → Articles of Association
5. Filter by **International** → E-Apostille Request (should show "Irembo Sync" badge)
6. Search "Power" → Special Power of Attorney appears
7. Click download on a template

---

## Scenario 7: Reports & Analytics

### 7.1 — Review practice metrics

1. Navigate to **Reports**
2. **Verify:** Default view shows 30-day range
3. Check KPI cards: Total Revenue, Collected, Outstanding, Case Volume
4. **Verify:** Charts render:
   - Monthly Revenue Trend (bar chart)
   - Revenue by Act (donut/pie chart)
   - Pipeline by Status (horizontal bars)
5. Switch range to **Quarter**, then **Year**, then **All Time**
6. **Verify:** Data updates with each range change
7. Check Operational Insights:
   - Most Profitable Act
   - Average Fee per Case
   - Collection Rate percentage
8. Click **Export CSV** and verify the download contains correct data

---

## Scenario 8: Dashboard Workflow

### 8.1 — Daily overview

1. Navigate to **Dashboard**
2. **Verify:** Correct time-based greeting
3. **Verify:** KPI cards show:
   - Revenue This Month
   - Active Cases (count + "open")
   - Outstanding Fees
4. **Verify:** Recent Cases section shows latest cases with status badges
5. Click **View All** → navigates to Cases page
6. Click **New Client** → navigates to client creation
7. Click **New Case** → navigates to case creation
8. **Verify:** "Need a document?" card links to Templates
9. **Verify:** Today's Schedule section shows (empty for now)

---

## Scenario 9: Client Detail Deep Dive

### 9.1 — View client with cases

1. Go to **Clients** → click on **Jean-Pierre Habimana**
2. **Overview** tab: Verify all info (name, ID, phone, email, address, type badge)
3. **Cases** tab:
   - **Verify:** Land sale case appears with reference, title, status
   - Click the case row → navigates to case detail
   - Click **New Case** → pre-selects this client
4. **Documents** tab:
   - **Verify:** All documents from this client's cases appear
   - Shows case reference alongside each document

---

## Scenario 10: Internationalization (i18n)

### 10.1 — Switch to French

1. Go to **Settings** → **Profile** tab
2. Click **Français**
3. **Verify all pages:**
   - Sidebar: "Tableau de bord", "Dossiers", "Clients", "Modèles", "Facturation", "Rapports", "Paramètres"
   - Dashboard: "Bonjour, Jean-Claude", "Revenus ce mois", "Dossiers actifs"
   - Case statuses: "Nouveau", "Documents en attente", "En examen", "Prêt à signer", "Signé", "Archivé"
   - Landing page: "Chaque acte. Chaque client. Une plateforme."
4. Switch to **Kinyarwanda** and verify key labels change

### 10.2 — Language persistence

1. Switch to French, close the browser tab
2. Reopen the app
3. **Verify:** App loads in French (persisted in localStorage)

---

## Scenario 11: Landing Page (Public)

### 11.1 — Full landing page review

1. Log out or visit `/` directly
2. **Verify navigation:**
   - Logo "Notare" links to `/`
   - "Features" scrolls to features section
   - "Pricing" scrolls to pricing section
   - "Log In" links to `/login`
   - "Get Started Free" links to `/register`
3. **Verify hero section:**
   - Headline, subtitle, and CTA button visible
   - Illustration image loads (not broken)
4. **Verify stats row:** 995+, 0, 2023 with labels
5. **Verify features:** 3 feature cards with icons
6. **Verify case management section** with mock case rows
7. **Verify pricing:** 3 tiers (Starter RWF 25K, Professional RWF 75K, Firm RWF 200K)
8. **Verify CTA strip** at bottom with "Create Your Free Office"

### 11.2 — Keyboard navigation (a11y)

1. Tab through the entire landing page using keyboard
2. **Verify:** All links and buttons receive visible focus outline (blue ring)
3. **Verify:** Focus order follows visual layout (nav → hero CTA → features → pricing → CTA)

---

## Scenario 12: Edge Cases & Error Handling

### 12.1 — Invalid login

1. Try logging in with wrong password
2. **Verify:** "Invalid email or password." error shown
3. Try with non-existent email
4. **Verify:** Same error (no information leakage)

### 12.2 — Unauthorized access

1. While logged out, try navigating to `/dashboard`
2. **Verify:** Redirected to `/login`

### 12.3 — Empty states

1. Register a brand new account
2. **Verify:** Dashboard shows "No cases found" with "Create First Case" button
3. Go to Cases → **Verify:** Empty state with illustration and CTA
4. Go to Clients → **Verify:** Empty state
5. Go to Billing → **Verify:** "No fees found" message

### 12.4 — Mobile responsive (if implemented)

1. Resize browser to < 768px
2. **Verify:** Hamburger menu appears in app shell
3. Click hamburger → sidebar slides in
4. Click overlay or X → sidebar closes

---

## Quick Reference: Status Flow Diagram

```
New → Documents Pending → Under Review → Ready to Sign → Signed → Archived
 ↓         ↑    ↓              ↑    ↓              ↑
 └→ Archived    └→ New         └→ Docs Pending    └→ Under Review
```

## Quick Reference: Fee Calculation

| Service Type | Base Fee |
|---|---|
| Acte de vente | Based on property value (presidential order schedule) |
| Procuration | Fixed fee |
| Affidavit | Fixed fee |
| Testament | Fixed fee |
| ... | Per schedule |

**Private notary premium:** Base fee × 30% added on top.

---

## Checklist: All Features Tested

- [ ] Registration flow
- [ ] Login / logout
- [ ] Dashboard KPIs and empty states
- [ ] Client CRUD (Individual, Company, Foreigner)
- [ ] Client validation (National ID, duplicates)
- [ ] Client detail (overview, cases, documents tabs)
- [ ] Case creation wizard (4 steps)
- [ ] Fee calculation (base + premium)
- [ ] Status transitions (all 6 states, forward + backward)
- [ ] Checklist enforcement
- [ ] Document upload (file type/size validation)
- [ ] Document lifecycle (upload → final → signed)
- [ ] Payment recording (3 methods)
- [ ] Billing overview (KPIs, filters, search, CSV export)
- [ ] Template library (categories, search, download)
- [ ] Reports (KPIs, charts, date ranges, CSV export)
- [ ] Settings (office, profile, security, language)
- [ ] i18n (English, French, Kinyarwanda)
- [ ] Landing page (all sections, links, a11y)
- [ ] Keyboard navigation and focus styles
- [ ] Empty states across all pages
- [ ] Error handling (invalid login, unauthorized access)
- [ ] Mobile sidebar (hamburger menu)
