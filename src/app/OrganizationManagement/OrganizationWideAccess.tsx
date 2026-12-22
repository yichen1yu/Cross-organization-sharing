import * as React from 'react';
import {
  Alert, AlertActionCloseButton, AlertGroup, Breadcrumb, BreadcrumbItem, Button, Checkbox,
  Content, Dropdown, DropdownItem, DropdownList, EmptyState, EmptyStateBody, MenuToggle,
  Modal, ModalBody, ModalFooter, ModalHeader, PageSection, Pagination, SearchInput,
  Title, Toolbar, ToolbarContent, ToolbarItem, Wizard, WizardHeader, WizardStep,
} from '@patternfly/react-core';
import { EllipsisVIcon, FilterIcon } from '@patternfly/react-icons';
import { Table, Tbody, Td, Th, Thead, Tr, ThProps } from '@patternfly/react-table';
import { getGroups } from '@app/utils/groupsStore';
import { allRoles } from '@app/utils/rolesData';

type OrganizationGrant = {
  groupId: string;
  groupName: string;
  description: string;
  users: string;
  roles: string[];
  lastModified: string;
  modifiedAt: number;
};

const GRANTS_STORAGE_KEY = 'prototype-organization-wide-grants';
const initialGrants: OrganizationGrant[] = [
  {
    groupId: 'g7', groupName: 'Default admin access', description: 'This group contains all org admin users.',
    users: 'All org admins', roles: ['User Access administrator', 'Cost administrator', 'Notifications administrator', 'Inventory administrator'],
    lastModified: '18 days ago', modifiedAt: Date.now() - 18 * 86400000,
  },
  {
    groupId: 'g6', groupName: 'Default access', description: 'This group contains all users in your organization.',
    users: 'All users', roles: ['Compliance viewer'], lastModified: '18 days ago', modifiedAt: Date.now() - 18 * 86400000,
  },
];

function readGrants(): OrganizationGrant[] {
  try {
    const stored = sessionStorage.getItem(GRANTS_STORAGE_KEY);
    const parsed = stored ? JSON.parse(stored) : null;
    return Array.isArray(parsed) ? parsed : initialGrants;
  } catch {
    return initialGrants;
  }
}

const OrganizationWideAccess: React.FunctionComponent = () => {
  const [grants, setGrants] = React.useState<OrganizationGrant[]>(readGrants);
  const [filter, setFilter] = React.useState('');
  const [filterOpen, setFilterOpen] = React.useState(false);
  const [sortBy, setSortBy] = React.useState<{ index: number; direction: 'asc' | 'desc' }>({ index: 0, direction: 'asc' });
  const [page, setPage] = React.useState(1);
  const [perPage, setPerPage] = React.useState(10);
  const [openMenu, setOpenMenu] = React.useState<string | null>(null);
  const [details, setDetails] = React.useState<OrganizationGrant | null>(null);
  const [grantWizardOpen, setGrantWizardOpen] = React.useState(false);
  const [selectedGroups, setSelectedGroups] = React.useState<Set<string>>(new Set());
  const [selectedRoles, setSelectedRoles] = React.useState<Set<string>>(new Set());
  const [groupSearch, setGroupSearch] = React.useState('');
  const [roleSearch, setRoleSearch] = React.useState('');
  const [toast, setToast] = React.useState('');

  const query = filter.trim().toLowerCase();
  const filteredGrants = grants.filter(grant => grant.groupName.toLowerCase().includes(query)).sort((a, b) => {
    const direction = sortBy.direction === 'asc' ? 1 : -1;
    if (sortBy.index === 3) return (a.roles.length - b.roles.length) * direction;
    if (sortBy.index === 4) return (a.modifiedAt - b.modifiedAt) * direction;
    const value = (grant: OrganizationGrant) => sortBy.index === 2 ? grant.users : grant.groupName;
    return value(a).localeCompare(value(b), undefined, { numeric: true }) * direction;
  });
  const currentPage = Math.min(page, Math.max(1, Math.ceil(filteredGrants.length / perPage)));
  const pageRows = filteredGrants.slice((currentPage - 1) * perPage, currentPage * perPage);
  const sort = (columnIndex: number): ThProps['sort'] => ({
    sortBy, columnIndex,
    onSort: (_event, index, direction) => { setSortBy({ index, direction }); setPage(1); },
  });
  const onPerPageSelect = (_event: React.MouseEvent | React.KeyboardEvent | MouseEvent, value: number) => {
    setPerPage(value);
    setPage(1);
  };
  const allGroups = getGroups();
  const matchingGroups = allGroups.filter(group => group.name.toLowerCase().includes(groupSearch.trim().toLowerCase()));
  const matchingRoles = allRoles.filter(role => role.name.toLowerCase().includes(roleSearch.trim().toLowerCase()));

  const startGrantWizard = () => {
    setSelectedGroups(new Set());
    setSelectedRoles(new Set());
    setGroupSearch('');
    setRoleSearch('');
    setGrantWizardOpen(true);
  };

  const saveGrants = () => {
    const now = Date.now();
    const updated = [...grants];
    allGroups.filter(group => selectedGroups.has(group.id)).forEach(group => {
      const index = updated.findIndex(grant => grant.groupId === group.id);
      if (index >= 0) {
        updated[index] = { ...updated[index], roles: Array.from(new Set([...updated[index].roles, ...Array.from(selectedRoles)])), lastModified: 'Just now', modifiedAt: now };
      } else {
        updated.push({ groupId: group.id, groupName: group.name, description: group.description, users: String(group.members), roles: Array.from(selectedRoles), lastModified: 'Just now', modifiedAt: now });
      }
    });
    setGrants(updated);
    try { sessionStorage.setItem(GRANTS_STORAGE_KEY, JSON.stringify(updated)); } catch { /* Keep changes in memory. */ }
    setGrantWizardOpen(false);
    setToast('Organization-wide access updated successfully.');
  };

  return (
    <>
      <AlertGroup isToast isLiveRegion>
        {toast && <Alert variant="success" title={toast} actionClose={<AlertActionCloseButton onClose={() => setToast('')} />} />}
      </AlertGroup>
      <PageSection hasBodyWrapper={false}>
        <Breadcrumb>
          <BreadcrumbItem>Organization Management</BreadcrumbItem>
          <BreadcrumbItem isActive>Organization-wide Access</BreadcrumbItem>
        </Breadcrumb>
      </PageSection>
      <PageSection hasBodyWrapper={false}>
        <Content>
          <Title headingLevel="h1" size="2xl">Organization-wide Access</Title>
          <p>Grant organization-level access to users and groups.</p>
        </Content>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 24px', marginTop: 8 }}>
          <span><strong>Organization name:</strong> Pinnacle Corp</span>
          <span><strong>Account number:</strong> 540155</span>
          <span><strong>Organization ID:</strong> 1979710</span>
        </div>
      </PageSection>
      <PageSection hasBodyWrapper={false}>
        <Toolbar inset={{ default: 'insetNone' }}>
          <ToolbarContent>
            <ToolbarItem>
              <Dropdown
                isOpen={filterOpen}
                onOpenChange={setFilterOpen}
                onSelect={() => setFilterOpen(false)}
                toggle={(ref) => (
                  <MenuToggle ref={ref} isExpanded={filterOpen} icon={<FilterIcon />} onClick={() => setFilterOpen(!filterOpen)}>
                    Filter by user group
                  </MenuToggle>
                )}
              >
                <DropdownList><DropdownItem>Filter by user group</DropdownItem></DropdownList>
              </Dropdown>
            </ToolbarItem>
            <ToolbarItem>
              <SearchInput aria-label="Filter by user group" placeholder="Filter by user group" value={filter}
                onChange={(_event, value) => { setFilter(value); setPage(1); }} onClear={() => { setFilter(''); setPage(1); }} />
            </ToolbarItem>
            <ToolbarItem><Button variant="primary" onClick={startGrantWizard}>Grant access</Button></ToolbarItem>
            <ToolbarItem variant="pagination" align={{ default: 'alignEnd' }}>
              <Pagination widgetId="org-access-top-pagination" isCompact itemCount={filteredGrants.length} page={currentPage} perPage={perPage}
                onSetPage={(_event, value) => setPage(value)} onPerPageSelect={onPerPageSelect} />
            </ToolbarItem>
          </ToolbarContent>
        </Toolbar>
        <div style={{ overflowX: 'auto' }}>
          <Table aria-label="Organization-wide access" style={{ minWidth: 900, tableLayout: 'fixed' }}>
            <Thead><Tr>
              <Th width={25} sort={sort(0)}>User group name</Th><Th width={25}>Description</Th>
              <Th width={15} sort={sort(2)}>Users</Th><Th width={15} sort={sort(3)}>Roles</Th>
              <Th width={20} sort={sort(4)}>Last modified</Th>
              <Th aria-label="Row actions" style={{ width: 56 }}><span className="pf-v6-screen-reader">Row actions</span></Th>
            </Tr></Thead>
            <Tbody>
              {pageRows.map(grant => (
                <Tr key={grant.groupId}>
                  <Td dataLabel="User group name">{grant.groupName}</Td>
                  <Td dataLabel="Description" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{grant.description}</Td>
                  <Td dataLabel="Users">{grant.users}</Td><Td dataLabel="Roles">{grant.roles.length}</Td>
                  <Td dataLabel="Last modified">{grant.lastModified}</Td>
                  <Td isActionCell>
                    <Dropdown isOpen={openMenu === grant.groupId} onOpenChange={isOpen => { if (!isOpen) setOpenMenu(null); }}
                      popperProps={{ position: 'right', appendTo: () => document.body }}
                      toggle={(ref) => <MenuToggle ref={ref} variant="plain" aria-label={`Row actions for ${grant.groupName}`}
                        isExpanded={openMenu === grant.groupId} onClick={() => setOpenMenu(openMenu === grant.groupId ? null : grant.groupId)}><EllipsisVIcon /></MenuToggle>}>
                      <DropdownList><DropdownItem onClick={() => { setDetails(grant); setOpenMenu(null); }}>View details</DropdownItem></DropdownList>
                    </Dropdown>
                  </Td>
                </Tr>
              ))}
              {pageRows.length === 0 && <Tr><Td colSpan={6}><EmptyState headingLevel="h2" titleText="No results found"><EmptyStateBody>No user groups match your filter.</EmptyStateBody></EmptyState></Td></Tr>}
            </Tbody>
          </Table>
        </div>
        <Pagination widgetId="org-access-bottom-pagination" variant="bottom" itemCount={filteredGrants.length} page={currentPage} perPage={perPage}
          onSetPage={(_event, value) => setPage(value)} onPerPageSelect={onPerPageSelect} />
      </PageSection>

      {details && <Modal isOpen variant="medium" onClose={() => setDetails(null)} aria-label="Organization access details">
        <ModalHeader title={details.groupName} /><ModalBody>
          <p>{details.description}</p><Title headingLevel="h2" size="md" style={{ marginTop: 16 }}>Roles</Title>
          <ul>{details.roles.map(role => <li key={role}>{role}</li>)}</ul>
        </ModalBody><ModalFooter><Button variant="link" onClick={() => setDetails(null)}>Close</Button></ModalFooter>
      </Modal>}

      {grantWizardOpen && <Modal isOpen variant="large" onClose={() => setGrantWizardOpen(false)} aria-label="Grant organization-wide access wizard" className="trusted-wizard-modal">
        <Wizard onClose={() => setGrantWizardOpen(false)} onSave={saveGrants} startIndex={1}
          header={<WizardHeader title="Grant organization-wide access" description="Select groups and roles for organization-level access." onClose={() => setGrantWizardOpen(false)} />}>
          <WizardStep id="org-grant-groups" name="Select user groups" footer={{ isBackHidden: true, isNextDisabled: selectedGroups.size === 0 }}>
            <div style={{ padding: 16 }}><Title headingLevel="h3" size="lg">Select user groups</Title>
              <SearchInput aria-label="Search user groups" placeholder="Filter by user group" value={groupSearch} onChange={(_event, value) => setGroupSearch(value)} onClear={() => setGroupSearch('')} style={{ marginTop: 16, maxWidth: 320 }} />
              <div style={{ marginTop: 16 }}>
                {matchingGroups.map(group => <Checkbox key={group.id} id={`org-grant-${group.id}`} label={group.name} isChecked={selectedGroups.has(group.id)} onChange={(_event, checked) => setSelectedGroups(previous => {
                  const next = new Set(previous); if (checked) next.add(group.id); else next.delete(group.id); return next;
                })} />)}
                {matchingGroups.length === 0 && <p>No user groups match your search.</p>}
              </div>
            </div>
          </WizardStep>
          <WizardStep id="org-grant-roles" name="Select roles" isDisabled={selectedGroups.size === 0} footer={{ isNextDisabled: selectedRoles.size === 0 }}>
            <div style={{ padding: 16 }}><Title headingLevel="h3" size="lg">Select roles</Title>
              <SearchInput aria-label="Search roles" placeholder="Filter by role name" value={roleSearch} onChange={(_event, value) => setRoleSearch(value)} onClear={() => setRoleSearch('')} style={{ marginTop: 16, maxWidth: 320 }} />
              <div style={{ marginTop: 16 }}>
                {matchingRoles.map(role => <Checkbox key={role.id} id={`org-grant-role-${role.id}`} label={role.name} isChecked={selectedRoles.has(role.name)} onChange={(_event, checked) => setSelectedRoles(previous => {
                  const next = new Set(previous); if (checked) next.add(role.name); else next.delete(role.name); return next;
                })} />)}
                {matchingRoles.length === 0 && <p>No roles match your search.</p>}
              </div>
            </div>
          </WizardStep>
          <WizardStep id="org-grant-review" name="Review" isDisabled={selectedGroups.size === 0 || selectedRoles.size === 0} footer={{ nextButtonText: 'Submit' }}>
            <div style={{ padding: 16 }}><Title headingLevel="h3" size="lg">Review</Title>
              <p style={{ marginTop: 16 }}><strong>Organization:</strong> Pinnacle Corp</p>
              <p><strong>User groups:</strong> {allGroups.filter(group => selectedGroups.has(group.id)).map(group => group.name).join(', ')}</p>
              <p><strong>Roles:</strong> {Array.from(selectedRoles).join(', ')}</p>
            </div>
          </WizardStep>
        </Wizard>
      </Modal>}
    </>
  );
};

export { OrganizationWideAccess };
