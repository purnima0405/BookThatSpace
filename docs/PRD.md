# BookThatSpace – MVP Product Requirements Document (PRD)

*Internal code‑name; branding TBD*
*Updated: 30 May 2025*

---

## 1 · Vision & Objectives

### Vision

Effortless discovery and booking of small‑event venues in Bangalore and Hyderabad.

### Objectives & Success Metrics

| Objective                                           | KPI                                                       |
| --------------------------------------------------- | --------------------------------------------------------- |
| Reduce friction in listing and booking              | • Venue listed ≤ 10 min<br>• Booking completed ≤ 10 min   |
| Validate problem‑solution fit via invite‑only pilot | ≥ 10 paid bookings across ≥ 5 venues within first 60 days |

---

## 2 · Target Users

* **Demand:** meetup hosts, workshop facilitators, small‑event organisers.
* **Supply:** cafés (off‑hours), co‑working spaces, art/yoga studios, community hubs.

---

## 3 · Core User Flows (revised)

| # | Flow                  | Steps                                                                                                                              | Guards / Edge‑cases                          |
| - | --------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| 1 | **Auth**              | `/login` → magic‑link / OTP → redirect to `/venues?city=`                                                                          | Expired link → “resend”                      |
| 2 | **Browse venues**     | Select city → list & search cards (lazy load)                                                                                      | 0 venues → “Join wait‑list”                  |
| 3 | **Venue detail**      | Gallery, map pin, price, hours                                                                                                     | Missing image → fallback thumbnail           |
| 4 | **Start booking**     | Select date/time → availability TX → create `pending/unpaid` booking → Razorpay Checkout                                           | Slot collision toast                         |
| 5 | **Payment**           | Razorpay → webhook marks `paid`                                                                                                    | Webhook retry queue                          |
| 6 | **Owner decision**    | Dashboard → Accept / Reject → email organiser                                                                                      | 24 h cron auto‑expires + refund              |
| 7 | **Add venue**         | “List your space” → form → Google Place import or manual + ImageKit upload → save venue & hours → **auto‑promote user to `owner`** | Google photo quota exhausted → manual upload |
| 8 | **Edit availability** | Multi‑block selector per weekday                                                                                                   | Overlaps rejected at DB level                |
| 9 | **Notifications**     | Email on booking state change; in‑app banner fallback                                                                              | Bounce logged                                |

### Automatic role upgrade

* New users start with `roles = {'organiser'}`.
* First venue insert triggers `roles ∪= {'owner'}` (DB trigger or API).
* Header always shows “List your space”; shows “My venues” only if `owner`.
* Login redirect: if user is `owner` and owns ≥ 1 venue → `/owner/venues`, else `/venues?city=`.

---

## 4 · Tech Stack

| Layer       | Choice                                                    | Reason                               |
| ----------- | --------------------------------------------------------- | ------------------------------------ |
| Front‑end   | Next.js 14 (App Router) + React 18 + Tailwind + shadcn/ui | Fast scaffold, accessible components |
| Forms       | React‑Hook‑Form + Zod                                     | Shared validation                    |
| Auth & DB   | **Supabase** (Postgres + Auth)                            | Magic‑link OTP, RLS                  |
| ORM         | Prisma                                                    | Familiar DX                          |
| Images      | **ImageKit** direct uploads (20 GB free)                  | Bypass Supabase 1 GB limit           |
| Payments    | Razorpay Checkout (Test mode)                             | India‑friendly PSP                   |
| E‑mail      | Resend (transactional) + Supabase SMTP (auth)             | High deliverability                  |
| Bot defence | Vercel WAF + Upstash Redis token bucket                   | Lightweight rate‑limit               |
| Deployment  | Vercel Hobby → Pro                                        | 1‑click preview URLs                 |

---

## 5 · Data Model (MVP)

```sql
-- USERS ---------------------------------------------------
CREATE TABLE users (
  id           uuid PRIMARY KEY,              -- Supabase UID
  roles        text[] DEFAULT ARRAY['organiser'],
  name         text,
  default_city text,
  CHECK (roles <@ ARRAY['organiser','owner'])
);

-- VENUES --------------------------------------------------
CREATE TABLE venues (
  id            bigserial PRIMARY KEY,
  owner_id      uuid REFERENCES users(id),
  name          text NOT NULL,
  description   text,
  city          text CHECK (city IN ('blr','hyd')),
  location      point,                       -- lon/lat
  hourly_price  numeric(10,2),
  capacity      int,
  amenities     jsonb
);
CREATE INDEX idx_venues_city      ON venues(city);
CREATE INDEX idx_venues_location  ON venues USING GIST (location);

-- PHOTOS --------------------------------------------------
CREATE TABLE venue_image (
  id         bigserial PRIMARY KEY,
  venue_id   bigint REFERENCES venues(id) ON DELETE CASCADE,
  url        text NOT NULL,
  file_id    text,
  width      int,
  height     int,
  sort_order smallint DEFAULT 0
);
CREATE INDEX idx_image_venue_sort ON venue_image(venue_id, sort_order);

-- WEEKLY HOURS -------------------------------------------
CREATE TABLE venue_hours (
  id         bigserial PRIMARY KEY,
  venue_id   bigint REFERENCES venues(id) ON DELETE CASCADE,
  weekday    smallint CHECK (weekday BETWEEN 0 AND 6),
  open_time  time,
  close_time time,
  CHECK (open_time < close_time)
);
CREATE INDEX idx_hours_venue_day ON venue_hours(venue_id, weekday);

-- EXCEPTIONS / OVERRIDES ---------------------------------
CREATE TABLE venue_hours_override (
  id         bigserial PRIMARY KEY,
  venue_id   bigint REFERENCES venues(id) ON DELETE CASCADE,
  day        date,
  is_closed  boolean DEFAULT true,
  open_time  time,
  close_time time,
  CHECK (open_time IS NULL OR open_time < close_time)
);
CREATE INDEX idx_override_venue_day ON venue_hours_override(venue_id, day);

-- BOOKINGS -----------------------------------------------
CREATE TABLE bookings (
  id              bigserial PRIMARY KEY,
  venue_id        bigint REFERENCES venues(id) ON DELETE CASCADE,
  organiser_id    uuid   REFERENCES users(id),
  starts_at       timestamptz,
  ends_at         timestamptz,
  total_amount    numeric(10,2),
  booking_status  text CHECK (booking_status IN ('pending','confirmed','rejected','expired')),
  payment_status  text CHECK (payment_status  IN ('unpaid','paid','refunded')),
  UNIQUE (venue_id, starts_at, ends_at)
);

-- Trigger: auto‑promote organiser to owner ---------------
CREATE FUNCTION promote_to_owner() RETURNS trigger AS $$
BEGIN
  UPDATE users
  SET roles = array_append(roles, 'owner')
  WHERE id = NEW.owner_id
    AND NOT roles @> ARRAY['owner'];
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_promote_owner
AFTER INSERT ON venues
FOR EACH ROW EXECUTE FUNCTION promote_to_owner();
```

### Row‑Level Security

* **Organiser:** `SELECT` bookings where `organiser_id = auth.uid()`.
* **Owner:** `SELECT/UPDATE` bookings for venues they own.
* `users.roles` writable only via privileged RPC or trigger.

---

## 6 · Edge Cases & Risk Mitigation

| Area                               | Risk                                          | Mitigation                    |
| ---------------------------------- | --------------------------------------------- | ----------------------------- |
| Double‑booking                     | Parallel requests create same slot            | DB `UNIQUE` + availability TX |
| Owner silent post‑payment          | Auto‑expire & refund at +24 h cron            |                               |
| Owners miss “List your space”      | High‑contrast button + onboarding email       |                               |
| Image storage limit                | ImageKit free 20 GB; pay‑as‑you‑go after      |                               |
| Scraping / abuse                   | Vercel WAF (100 req/min) + Redis token bucket |                               |
| Redirect loop (owner but 0 venues) | Dashboard redirects to Add‑Venue              |                               |
| Email deliverability               | Resend + bounce logging                       |                               |
| Future geography                   | Switch to PostGIS `geography`                 |                               |

---

## 7 · MVP Build Plan (14 days)

| Day | Deliverable                                                          |
| --- | -------------------------------------------------------------------- |
| 1   | Repo init, Tailwind/shadcn scaffold, Supabase project, Prisma models |
| 2   | Auth flow (`organiser` default), RLS policies                        |
| 3–4 | City filter, venue list & detail APIs + pages                        |
| 5   | ImageKit direct‑upload, Add‑Venue form (auto‑promote)                |
| 6   | Weekly availability UI & tables                                      |
| 7–8 | Booking wizard + Razorpay sandbox                                    |
| 9   | Owner dashboard                                                      |
| 10  | Resend email hooks                                                   |
| 11  | WAF + Redis rate‑limit; cron auto‑expire                             |
| 12  | Seed demo data; smoke tests                                          |
| 13  | Vercel deploy, custom domain, `robots.txt` Disallow                  |
| 14  | Pilot onboarding deck & feedback capture                             |

---

## 8 · Post‑MVP Backlog (priority)

1. Interactive map view (Mapbox) with clustering
2. Public landing page + SEO
3. SMS / WhatsApp alerts
4. Google Calendar sync
5. Repeat & recurring bookings
6. Mobile PWA / React‑Native app
7. City expansion (PostGIS geosearch)
8. Owner payout dashboard & dispute workflow

---

### Sign‑off

This PRD reflects all agreed requirements for the “BookThatSpace” MVP, incorporating organiser‑by‑default onboarding. Any future change must be recorded in `CHANGELOG.md` and accompanied by schema migrations where applicable.
