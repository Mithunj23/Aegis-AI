import { createClient } from '@supabase/supabase-js';
import { ThreatScan, Organization, AnalyticsData, ThreatTrend } from '../types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export async function saveThreatScan(scan: Omit<ThreatScan, 'id' | 'created_at'>) {
  const { data, error } = await supabase
    .from('threat_scans')
    .insert([scan])
    .select()
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data;
}

export async function getThreatScans(organizationId: string, limit = 50) {
  const { data, error } = await supabase
    .from('threat_scans')
    .select('*')
    .eq('organization_id', organizationId)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw new Error(error.message);
  return data || [];
}

export async function getAnalytics(organizationId: string, days = 30) {
  const { data, error } = await supabase
    .from('scan_analytics')
    .select('*')
    .eq('organization_id', organizationId)
    .order('date', { ascending: false })
    .limit(days);

  if (error) throw new Error(error.message);
  return (data || []) as AnalyticsData[];
}

export async function getThreatTrends(organizationId: string, days = 30): Promise<ThreatTrend[]> {
  const { data, error } = await supabase
    .from('threat_scans')
    .select('created_at, risk_level')
    .eq('organization_id', organizationId)
    .gte('created_at', new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString());

  if (error) throw new Error(error.message);

  const groupedByDate = new Map<string, Record<string, number>>();

  (data || []).forEach(scan => {
    const date = new Date(scan.created_at).toISOString().split('T')[0];
    if (!groupedByDate.has(date)) {
      groupedByDate.set(date, { low: 0, medium: 0, high: 0, critical: 0 });
    }
    const counts = groupedByDate.get(date)!;
    counts[scan.risk_level.toLowerCase()] = (counts[scan.risk_level.toLowerCase()] || 0) + 1;
  });

  return Array.from(groupedByDate.entries())
    .map(([date, counts]) => ({ date, ...counts } as ThreatTrend))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export async function createOrganization(org: Omit<Organization, 'id' | 'created_at'>) {
  const { data, error } = await supabase
    .from('organizations')
    .insert([org])
    .select()
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data;
}

export async function getOrganizations() {
  const { data, error } = await supabase
    .from('organizations')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return (data || []) as Organization[];
}

export async function addTeamMember(organizationId: string, userId: string, role = 'member') {
  const { data, error } = await supabase
    .from('team_members')
    .insert([{ organization_id: organizationId, user_id: userId, role }])
    .select()
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data;
}
