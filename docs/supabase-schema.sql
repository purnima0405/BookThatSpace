-- BookThatSpace Database Schema
-- Run this in your Supabase SQL Editor

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- USERS TABLE --
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT auth.uid(),
  roles text[] DEFAULT ARRAY['organiser'],
  name text,
  email text,
  default_city text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  CONSTRAINT valid_roles CHECK (roles <@ ARRAY['organiser','owner'])
);

-- VENUES TABLE --
CREATE TABLE IF NOT EXISTS venues (
  id bigserial PRIMARY KEY,
  owner_id uuid REFERENCES users(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  city text CHECK (city IN ('blr','hyd')),
  address text,
  location point, -- lon/lat for PostGIS later
  hourly_price numeric(10,2),
  capacity int,
  amenities jsonb DEFAULT '[]'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- VENUE IMAGES TABLE --
CREATE TABLE IF NOT EXISTS venue_images (
  id bigserial PRIMARY KEY,
  venue_id bigint REFERENCES venues(id) ON DELETE CASCADE,
  url text NOT NULL,
  file_id text,
  width int,
  height int,
  sort_order smallint DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- VENUE HOURS TABLE --
CREATE TABLE IF NOT EXISTS venue_hours (
  id bigserial PRIMARY KEY,
  venue_id bigint REFERENCES venues(id) ON DELETE CASCADE,
  weekday smallint CHECK (weekday BETWEEN 0 AND 6), -- 0 = Sunday
  open_time time,
  close_time time,
  created_at timestamptz DEFAULT now(),
  CONSTRAINT valid_hours CHECK (open_time < close_time)
);

-- VENUE HOURS OVERRIDES TABLE --
CREATE TABLE IF NOT EXISTS venue_hours_override (
  id bigserial PRIMARY KEY,
  venue_id bigint REFERENCES venues(id) ON DELETE CASCADE,
  date date,
  is_closed boolean DEFAULT true,
  open_time time,
  close_time time,
  created_at timestamptz DEFAULT now(),
  CONSTRAINT valid_override_hours CHECK (open_time IS NULL OR open_time < close_time)
);

-- BOOKINGS TABLE --
CREATE TABLE IF NOT EXISTS bookings (
  id bigserial PRIMARY KEY,
  venue_id bigint REFERENCES venues(id) ON DELETE CASCADE,
  organiser_id uuid REFERENCES users(id),
  starts_at timestamptz,
  ends_at timestamptz,
  total_amount numeric(10,2),
  booking_status text DEFAULT 'pending' CHECK (booking_status IN ('pending','confirmed','rejected','expired')),
  payment_status text DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid','paid','refunded')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE (venue_id, starts_at, ends_at)
);

-- INDEXES --
CREATE INDEX IF NOT EXISTS idx_venues_city ON venues(city);
CREATE INDEX IF NOT EXISTS idx_venues_owner ON venues(owner_id);
CREATE INDEX IF NOT EXISTS idx_venue_images_venue_sort ON venue_images(venue_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_venue_hours_venue_day ON venue_hours(venue_id, weekday);
CREATE INDEX IF NOT EXISTS idx_venue_hours_override_venue_day ON venue_hours_override(venue_id, date);
CREATE INDEX IF NOT EXISTS idx_bookings_venue ON bookings(venue_id);
CREATE INDEX IF NOT EXISTS idx_bookings_organiser ON bookings(organiser_id);

-- TRIGGERS --
-- Auto-promote user to owner when they create their first venue
CREATE OR REPLACE FUNCTION promote_to_owner() 
RETURNS trigger AS $$
BEGIN
  UPDATE users
  SET roles = array_append(roles, 'owner')
  WHERE id = NEW.owner_id
    AND NOT roles @> ARRAY['owner'];
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_promote_owner ON venues;
CREATE TRIGGER trg_promote_owner
  AFTER INSERT ON venues
  FOR EACH ROW 
  EXECUTE FUNCTION promote_to_owner();

-- Updated at triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_venues_updated_at BEFORE UPDATE ON venues
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_bookings_updated_at BEFORE UPDATE ON bookings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ROW LEVEL SECURITY POLICIES --
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE venues ENABLE ROW LEVEL SECURITY;
ALTER TABLE venue_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE venue_hours ENABLE ROW LEVEL SECURITY;
ALTER TABLE venue_hours_override ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

-- Users can read their own data and update their own profile
CREATE POLICY "Users can view own profile" ON users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE USING (auth.uid() = id);

-- Venues are publicly readable, owners can manage their own
CREATE POLICY "Anyone can view venues" ON venues
  FOR SELECT USING (true);

CREATE POLICY "Owners can insert venues" ON venues
  FOR INSERT WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Owners can update own venues" ON venues
  FOR UPDATE USING (auth.uid() = owner_id);

CREATE POLICY "Owners can delete own venues" ON venues
  FOR DELETE USING (auth.uid() = owner_id);

-- Venue images follow venue permissions
CREATE POLICY "Anyone can view venue images" ON venue_images
  FOR SELECT USING (true);

CREATE POLICY "Venue owners can manage images" ON venue_images
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM venues 
      WHERE venues.id = venue_images.venue_id 
      AND venues.owner_id = auth.uid()
    )
  );

-- Venue hours follow venue permissions
CREATE POLICY "Anyone can view venue hours" ON venue_hours
  FOR SELECT USING (true);

CREATE POLICY "Venue owners can manage hours" ON venue_hours
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM venues 
      WHERE venues.id = venue_hours.venue_id 
      AND venues.owner_id = auth.uid()
    )
  );

-- Venue hours overrides follow venue permissions
CREATE POLICY "Anyone can view venue hours overrides" ON venue_hours_override
  FOR SELECT USING (true);

CREATE POLICY "Venue owners can manage hours overrides" ON venue_hours_override
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM venues 
      WHERE venues.id = venue_hours_override.venue_id 
      AND venues.owner_id = auth.uid()
    )
  );

-- Bookings: organisers can see their own, owners can see bookings for their venues
CREATE POLICY "Organisers can view own bookings" ON bookings
  FOR SELECT USING (auth.uid() = organiser_id);

CREATE POLICY "Venue owners can view venue bookings" ON bookings
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM venues 
      WHERE venues.id = bookings.venue_id 
      AND venues.owner_id = auth.uid()
    )
  );

CREATE POLICY "Organisers can insert bookings" ON bookings
  FOR INSERT WITH CHECK (auth.uid() = organiser_id);

CREATE POLICY "Organisers can update own bookings" ON bookings
  FOR UPDATE USING (auth.uid() = organiser_id);

CREATE POLICY "Venue owners can update venue bookings" ON bookings
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM venues 
      WHERE venues.id = bookings.venue_id 
      AND venues.owner_id = auth.uid()
    )
  ); 