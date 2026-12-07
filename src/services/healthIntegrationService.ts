import type { ActivityRecord } from '../types/domain';

export type HealthProviderId = 'apple_health' | 'health_connect' | 'garmin_connect' | 'strava_oauth';

export interface HealthIntegrationDescriptor {
  id: HealthProviderId;
  name: string;
  platformRequirement: string;
  supportedMetrics: string[];
  connectionStatus: 'unavailable_in_browser' | 'requires_oauth_backend';
  explanation: string;
}

export interface HealthSyncAdapter {
  providerId: HealthProviderId;
  isSupportedInCurrentRuntime(): boolean;
  importRecentActivities(): Promise<ActivityRecord[]>;
}

export const HEALTH_INTEGRATION_CAPABILITIES: HealthIntegrationDescriptor[] = [
  {
    id: 'apple_health',
    name: 'Apple Health (HealthKit)',
    platformRequirement: 'Requires native iOS/watchOS app wrapper (Swift / Capacitor / React Native)',
    supportedMetrics: ['Steps', 'Active Energy', 'Heart Rate Zones', 'Workout Routes'],
    connectionStatus: 'unavailable_in_browser',
    explanation:
      'Web browsers cannot directly read Apple HealthKit databases for security and privacy reasons. Native mobile companion builds use the HealthSyncAdapter contract.',
  },
  {
    id: 'health_connect',
    name: 'Android Health Connect',
    platformRequirement: 'Requires Android native permissions via Health Connect SDK',
    supportedMetrics: ['Steps', 'Exercise Sessions', 'Distance', 'Sleep Duration'],
    connectionStatus: 'unavailable_in_browser',
    explanation:
      'Direct Health Connect access is restricted to verified Android applications. In the browser, steps and distance are recorded manually.',
  },
  {
    id: 'strava_oauth',
    name: 'Wearable & Activity APIs (OAuth 2.0)',
    platformRequirement: 'Requires OAuth client credentials & server-side token exchange',
    supportedMetrics: ['GPS Runs', 'Cycling Distance', 'Elapsed Duration'],
    connectionStatus: 'requires_oauth_backend',
    explanation:
      'Ready for future OAuth 2.0 integration through Supabase Edge Functions without storing client secrets in browser code.',
  },
];
