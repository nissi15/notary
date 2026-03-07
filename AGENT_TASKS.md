# Notare - Agent Task List

> Tasks for AI agents and contributors to pick up. Each section includes context, acceptance criteria, and example approaches.

---

## 1. Security Audit

**Priority:** High

### Tasks

- **Supabase Row-Level Security (RLS)**
  - Audit all tables (`notaries`, `profiles`, `cases`, `clients`, `documents`, `invoices`) for proper RLS policies
  - Ensure users can only read/write data belonging to their own `notary_id`
  - Test cross-tenant data access is blocked (user A cannot see user B's cases)
  - Example: `SELECT * FROM cases WHERE notary_id != current_user_notary_id` should return 0 rows

- **Auth Flow Hardening**
  - Review `src/pages/auth/Login.tsx` and `src/pages/auth/Register.tsx` for input validation
  - Ensure password requirements meet minimum standards (8+ chars, complexity)
  - Verify session tokens are handled securely in `src/stores/authStore.ts`
  - Check for proper logout/session invalidation

- **Input Sanitization**
  - Scan all form inputs across `src/pages/` for XSS vulnerabilities
  - Verify that user-supplied data rendered in templates (`@react-pdf/renderer`) is escaped
  - Check `src/pages/cases/CaseDetail.tsx` for injection risks in case notes/comments

- **Environment Variables**
  - Confirm `.env.local` is in `.gitignore` (it is)
  - Verify no secrets are hardcoded in source files
  - Check that `supabase.ts` properly validates env vars before use

### Example Test

```bash
# Check for hardcoded keys or secrets
grep -rn "supabase\|api_key\|secret\|password" src/ --include="*.ts" --include="*.tsx" | grep -v "node_modules" | grep -v ".env"
```

---

## 2. Testing

**Priority:** High

### Tasks

- **Set Up Testing Framework**
  - Install and configure Vitest + React Testing Library
  - Add test scripts to `package.json` (`test`, `test:watch`, `test:coverage`)
  - Create `vitest.config.ts` with proper path aliases

- **Unit Tests - Auth**
  - Test `Login` component renders form, handles submission, shows errors
  - Test `Register` component validates all required fields
  - Test `authStore` session fetch, login, logout flows
  - Mock `supabase.auth` methods

- **Unit Tests - Business Logic**
  - Test `src/lib/feeSchedule.ts` — verify fee calculations for all deed types, 30% private premium
  - Test `src/lib/caseChecklist.ts` — verify checklists generated per deed type
  - Test `src/lib/formatters.ts` — currency formatting (RWF), date formatting, reference number generation

- **Integration Tests - Case Lifecycle**
  - Test creating a new case from `CaseNew` page
  - Test case status transitions (New → In Review → Signed → Archived)
  - Test that documents auto-populate from case data
  - Test invoice generation links to correct fee schedule

- **E2E Tests (Playwright or Cypress)**
  - Full registration → login → create client → create case → generate document → billing flow
  - Test landing page navigation (Login, Get Started buttons route correctly)
  - Test protected routes redirect to `/login` when unauthenticated

### Example Test

```typescript
// src/lib/__tests__/feeSchedule.test.ts
import { describe, it, expect } from 'vitest';
import { calculateFee } from '../feeSchedule';

describe('feeSchedule', () => {
  it('calculates acte de vente fee correctly', () => {
    const fee = calculateFee('acte_de_vente', 50_000_000, 'public');
    expect(fee).toBeGreaterThan(0);
  });

  it('applies 30% premium for private notaries', () => {
    const publicFee = calculateFee('acte_de_vente', 50_000_000, 'public');
    const privateFee = calculateFee('acte_de_vente', 50_000_000, 'private');
    expect(privateFee).toBe(publicFee * 1.3);
  });
});
```

---

## 3. Accessibility (a11y)

**Priority:** Medium

### Tasks

- Add proper `aria-labels` to all interactive elements (nav links, form buttons)
- Ensure color contrast meets WCAG 2.1 AA (especially the grey `#555` text on `#E8E8E8` pill backgrounds)
- Add keyboard navigation support to the landing page nav
- Add `role` attributes to the landing page sections
- Test with screen reader (axe-core or Lighthouse audit)

---

## 4. Internationalization (i18n)

**Priority:** Medium

### Tasks

- `i18next` is installed but not yet wired up
- Extract all hardcoded strings from components into translation files
- Support at minimum: English (`en`), French (`fr`), Kinyarwanda (`rw`)
- Key areas: landing page, auth forms, case status labels, deed type names, invoice labels
- Add language switcher to settings page (`src/pages/settings/SettingsTabs.tsx`)

---

## 5. Performance

**Priority:** Low

### Tasks

- Audit bundle size — the landing page SVG illustration is inlined and very large (~200KB+)
  - Extract to a separate `.svg` file and lazy-load it
- Add `React.lazy()` + `Suspense` for route-level code splitting
- Add proper loading skeletons for data-fetching pages (Dashboard, CaseList, ClientList)
- Optimize `@tanstack/react-query` cache settings for Supabase queries

---

## 6. CI/CD Pipeline

**Priority:** Medium

### Tasks

- Set up GitHub Actions workflow:
  - `lint` → `typecheck` → `test` → `build`
  - Run on every PR to `main`
- Add Supabase migration checks (if using Supabase migrations)
- Add Lighthouse CI for performance regression checks
- Add dependency vulnerability scanning (`npm audit`)

### Example Workflow

```yaml
# .github/workflows/ci.yml
name: CI
on: [push, pull_request]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20 }
      - run: npm ci
      - run: npm run lint
      - run: npx tsc --noEmit
      - run: npm test -- --run
      - run: npm run build
```

---

## 7. Mobile Responsiveness

**Priority:** Medium

### Tasks

- The landing page CSS (`LandingPage.css`) needs responsive breakpoints
- At `<768px`: stack hero columns vertically, collapse nav to hamburger menu
- Test all app pages (Dashboard, CaseList, CaseDetail) on mobile viewports
- Pricing cards should stack on small screens
