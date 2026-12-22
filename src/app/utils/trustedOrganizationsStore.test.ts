describe('trusted organization prototype data', () => {
  beforeEach(() => {
    sessionStorage.clear();
    jest.resetModules();
  });

  it('retains connection changes and shared group choices across page reloads', () => {
    const store = require('./trustedOrganizationsStore') as typeof import('./trustedOrganizationsStore');
    store.updateTrustedConnections(current => current.map(connection =>
      connection.orgId === '500567' ? { ...connection, status: 'Revoked' } : connection
    ));
    store.setOwnSharedGroups('300123', []);
    const partnerGroups = store.getPartnerSharedGroups('300123');

    jest.resetModules();
    const reloaded = require('./trustedOrganizationsStore') as typeof import('./trustedOrganizationsStore');
    expect(reloaded.getTrustedConnections().find(connection => connection.orgId === '500567')?.status).toBe('Revoked');
    expect(reloaded.getOwnSharedGroups('300123')).toEqual([]);
    expect(reloaded.getPartnerSharedGroups('300123')).toEqual(partnerGroups);
  });

  it('provides a connected organization with no groups shared by the partner', () => {
    const store = require('./trustedOrganizationsStore') as typeof import('./trustedOrganizationsStore');
    const connection = store.getTrustedConnections().find(item => item.organizationName === 'Massive Dynamic');
    expect(connection?.status).toBe('Connected');
    expect(store.getPartnerSharedGroups(connection!.orgId)).toEqual([]);
  });
});
