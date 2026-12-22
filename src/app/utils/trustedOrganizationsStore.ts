export type TrustedConnection = {
  organizationName: string;
  orgId: string;
  status: 'Connected' | 'Revoked' | 'Rejected';
  connectedDate: string;
};

export type PartnerGroup = { id: string; name: string; members: number };

const CONNECTIONS_KEY = 'prototype-trusted-connections';
const SHARED_GROUPS_KEY = 'prototype-own-shared-groups';

const initialConnections: TrustedConnection[] = [
  { organizationName: 'Acme Corp', orgId: '100001', status: 'Connected', connectedDate: '2025-09-01' },
  { organizationName: 'Initech', orgId: '300123', status: 'Connected', connectedDate: '2025-09-12' },
  { organizationName: 'Soylent', orgId: '500567', status: 'Connected', connectedDate: '2025-09-05' },
  { organizationName: 'Stark Industries', orgId: '600234', status: 'Connected', connectedDate: '2025-08-15' },
  { organizationName: 'Massive Dynamic', orgId: '700456', status: 'Connected', connectedDate: '2025-07-20' },
  { organizationName: 'Dunder Mifflin', orgId: '800321', status: 'Connected', connectedDate: '2025-06-10' },
  { organizationName: 'Umbrella', orgId: '400789', status: 'Revoked', connectedDate: '2025-07-19' },
  { organizationName: 'Hooli', orgId: '500100', status: 'Rejected', connectedDate: '2025-05-15' },
];

function readStorage<T>(key: string, fallback: T): T {
  try {
    const stored = sessionStorage.getItem(key);
    return stored ? JSON.parse(stored) as T : fallback;
  } catch {
    return fallback;
  }
}

let connections = readStorage<TrustedConnection[]>(CONNECTIONS_KEY, initialConnections);
let ownSharedGroups = readStorage<Record<string, string[]>>(SHARED_GROUPS_KEY, {});

function persist(key: string, value: unknown) {
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Keep the prototype usable in memory when storage is unavailable.
  }
}

export function getTrustedConnections(): TrustedConnection[] {
  return connections;
}

export function updateTrustedConnections(updater: TrustedConnection[] | ((current: TrustedConnection[]) => TrustedConnection[])): TrustedConnection[] {
  connections = typeof updater === 'function' ? updater(connections) : updater;
  persist(CONNECTIONS_KEY, connections);
  return connections;
}

export function getOwnSharedGroups(orgId: string): string[] | undefined {
  return ownSharedGroups[orgId];
}

export function setOwnSharedGroups(orgId: string, groupIds: string[]): void {
  ownSharedGroups = { ...ownSharedGroups, [orgId]: groupIds };
  persist(SHARED_GROUPS_KEY, ownSharedGroups);
}

export function getPartnerSharedGroups(orgId: string): PartnerGroup[] {
  if (orgId === '700456') return [];
  if (orgId === '200045') {
    return [
      { id: 'fg-200045-0', name: 'Engineering leads', members: 8 },
      { id: 'fg-200045-1', name: 'Product managers', members: 4 },
      { id: 'fg-200045-2', name: 'Design ops', members: 3 },
      { id: 'fg-200045-3', name: 'QA engineers', members: 6 },
      { id: 'fg-200045-4', name: 'DevOps', members: 5 },
    ];
  }
  const names = ['Engineering', 'Operations', 'Cloud Services', 'Data Platform', 'Security Ops', 'DevOps', 'Analytics', 'Infrastructure'];
  const hash = Array.from(orgId).reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return Array.from({ length: 2 + (hash % 4) }, (_, index) => ({
    id: `fg-${orgId}-${index}`,
    name: names[(hash + index) % names.length],
    members: 2 + ((hash + index) % 10),
  }));
}
