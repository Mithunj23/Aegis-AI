/*
  # Create Threat Intelligence Platform Schema

  1. New Tables
    - `organizations` - Teams/organizations for collaboration
    - `team_members` - Organization membership management
    - `threat_scans` - Records of all threat analyses performed
    - `threat_intelligence` - Detailed threat data and insights
    - `threat_patterns` - Identified phishing/scam patterns
    - `threat_reports` - Generated security reports
    - `threat_library` - Community threat database
    - `scan_analytics` - Aggregated analytics and metrics
    - `user_preferences` - User settings and preferences

  2. Security
    - Enable RLS on all tables
    - Policies enforce organization membership verification

  3. Key Features
    - Multi-tenant support with organizations
    - Audit trail for all threat analyses
    - Historical analytics and trend data
    - Shared threat library for community intelligence
*/

CREATE TABLE IF NOT EXISTS organizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  description text,
  owner_id uuid NOT NULL,
  logo_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS team_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  role text DEFAULT 'member',
  joined_at timestamptz DEFAULT now(),
  UNIQUE(organization_id, user_id)
);

ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Organizations are viewable by members"
  ON organizations FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM team_members
      WHERE team_members.organization_id = organizations.id
      AND team_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Organization owners can update"
  ON organizations FOR UPDATE
  TO authenticated
  USING (owner_id = auth.uid())
  WITH CHECK (owner_id = auth.uid());

CREATE POLICY "Members can view their organizations"
  ON team_members FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE TABLE IF NOT EXISTS threat_scans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  input_type text NOT NULL,
  input_content text NOT NULL,
  risk_level text NOT NULL,
  risk_score integer NOT NULL,
  summary text NOT NULL,
  explanation text NOT NULL,
  detection_timestamp timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE threat_scans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Team members can view scans"
  ON threat_scans FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM team_members
      WHERE team_members.organization_id = threat_scans.organization_id
      AND team_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Authenticated users can insert scans"
  ON threat_scans FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE TABLE IF NOT EXISTS threat_intelligence (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  threat_scan_id uuid NOT NULL REFERENCES threat_scans(id) ON DELETE CASCADE,
  nlp_phishing_score integer,
  url_reputation_score integer,
  brand_impersonation_score integer,
  pattern_anomaly_score integer,
  data_exfiltration_risk boolean,
  malware_indicators text[],
  created_at timestamptz DEFAULT now()
);

ALTER TABLE threat_intelligence ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Team members can view intelligence"
  ON threat_intelligence FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM threat_scans ts
      JOIN team_members tm ON ts.organization_id = tm.organization_id
      WHERE ts.id = threat_intelligence.threat_scan_id
      AND tm.user_id = auth.uid()
    )
  );

CREATE TABLE IF NOT EXISTS threat_patterns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  threat_scan_id uuid NOT NULL REFERENCES threat_scans(id) ON DELETE CASCADE,
  pattern_name text NOT NULL,
  description text NOT NULL,
  severity text NOT NULL,
  confidence_score integer,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE threat_patterns ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Team members can view patterns"
  ON threat_patterns FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM threat_scans ts
      JOIN team_members tm ON ts.organization_id = tm.organization_id
      WHERE ts.id = threat_patterns.threat_scan_id
      AND tm.user_id = auth.uid()
    )
  );

CREATE TABLE IF NOT EXISTS threat_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  report_type text NOT NULL,
  threat_scans uuid[] DEFAULT ARRAY[]::uuid[],
  title text NOT NULL,
  summary text NOT NULL,
  metrics jsonb,
  recommendations text[],
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE threat_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Team members can view reports"
  ON threat_reports FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM team_members
      WHERE team_members.organization_id = threat_reports.organization_id
      AND team_members.user_id = auth.uid()
    )
  );

CREATE TABLE IF NOT EXISTS threat_library (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  threat_type text NOT NULL,
  threat_name text NOT NULL,
  description text NOT NULL,
  severity text NOT NULL,
  indicators text[],
  mitigation_steps text[],
  tags text[],
  threat_count integer DEFAULT 1,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE threat_library ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view threat library"
  ON threat_library FOR SELECT
  TO authenticated
  USING (is_active = true);

CREATE TABLE IF NOT EXISTS scan_analytics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  date date NOT NULL,
  total_scans integer DEFAULT 0,
  high_risk_count integer DEFAULT 0,
  critical_count integer DEFAULT 0,
  avg_risk_score integer DEFAULT 0,
  top_threat_type text,
  created_at timestamptz DEFAULT now(),
  UNIQUE(organization_id, date)
);

ALTER TABLE scan_analytics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Team members can view analytics"
  ON scan_analytics FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM team_members
      WHERE team_members.organization_id = scan_analytics.organization_id
      AND team_members.user_id = auth.uid()
    )
  );

CREATE TABLE IF NOT EXISTS user_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  default_organization_id uuid REFERENCES organizations(id),
  notification_email boolean DEFAULT true,
  threat_alerts boolean DEFAULT true,
  weekly_reports boolean DEFAULT true,
  theme text DEFAULT 'dark',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own preferences"
  ON user_preferences FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());
