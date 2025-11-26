-- Cell Tower Tracker - Supabase Database Schema
-- Run this SQL in your Supabase SQL Editor to set up the database

-- Create towers table
CREATE TABLE IF NOT EXISTS towers (
  id BIGSERIAL PRIMARY KEY,
  cell_id TEXT,
  lac TEXT,
  mcc TEXT,
  mnc TEXT,
  network TEXT,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  signal_strength INTEGER,
  technology TEXT,
  frequency TEXT,
  address TEXT,
  notes TEXT,
  contributor_name TEXT,
  contributor_email TEXT,
  source TEXT DEFAULT 'user',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  verified BOOLEAN DEFAULT FALSE
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_towers_network ON towers(network);
CREATE INDEX IF NOT EXISTS idx_towers_technology ON towers(technology);
CREATE INDEX IF NOT EXISTS idx_towers_location ON towers(latitude, longitude);
CREATE INDEX IF NOT EXISTS idx_towers_created_at ON towers(created_at DESC);

-- Enable Row Level Security (RLS)
ALTER TABLE towers ENABLE ROW LEVEL SECURITY;

-- Create policy to allow public read access
CREATE POLICY "Allow public read access" ON towers
  FOR SELECT
  USING (true);

-- Create policy to allow public insert (for contributions)
CREATE POLICY "Allow public insert" ON towers
  FOR INSERT
  WITH CHECK (true);

-- Create policy to allow public update
CREATE POLICY "Allow public update" ON towers
  FOR UPDATE
  USING (true);

-- Create policy to allow public delete (you might want to restrict this)
CREATE POLICY "Allow public delete" ON towers
  FOR DELETE
  USING (true);

-- Insert sample data
INSERT INTO towers (cell_id, lac, mcc, mnc, network, latitude, longitude, signal_strength, technology, frequency, source)
VALUES
  ('12345', '100', '310', '260', 'T-Mobile', 40.7128, -74.0060, -75, 'LTE', '1900 MHz', 'sample'),
  ('12346', '100', '310', '410', 'AT&T', 40.7580, -73.9855, -82, '5G', '2600 MHz', 'sample'),
  ('12347', '101', '310', '120', 'Verizon', 34.0522, -118.2437, -68, 'LTE', '700 MHz', 'sample'),
  ('12348', '102', '310', '260', 'T-Mobile', 41.8781, -87.6298, -79, '5G', '2600 MHz', 'sample'),
  ('12349', '103', '310', '410', 'AT&T', 29.7604, -95.3698, -71, 'LTE', '1900 MHz', 'sample');

-- Optional: Create a function to get statistics (more efficient for large datasets)
CREATE OR REPLACE FUNCTION get_tower_stats()
RETURNS JSON AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_build_object(
    'total_towers', (SELECT COUNT(*) FROM towers),
    'by_network', (
      SELECT json_agg(row_to_json(t))
      FROM (
        SELECT COALESCE(network, 'Unknown') as network, COUNT(*) as count
        FROM towers
        GROUP BY network
      ) t
    ),
    'by_technology', (
      SELECT json_agg(row_to_json(t))
      FROM (
        SELECT COALESCE(technology, 'Unknown') as technology, COUNT(*) as count
        FROM towers
        GROUP BY technology
      ) t
    )
  ) INTO result;

  RETURN result;
END;
$$ LANGUAGE plpgsql;
