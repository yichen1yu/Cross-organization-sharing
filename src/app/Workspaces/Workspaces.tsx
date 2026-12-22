import * as React from 'react';
import {
  Breadcrumb,
  BreadcrumbItem,
  Button,
  Card,
  CardBody,
  Content,
  Flex,
  FlexItem,
  PageSection,
  Tab,
  TabTitleText,
  Tabs,
  Title,
  Toolbar,
  ToolbarContent,
  ToolbarGroup,
  ToolbarItem,
  ToggleGroup,
  ToggleGroupItem,
  SearchInput,
  Dropdown,
  DropdownItem,
  DropdownList,
  MenuToggle,
  Checkbox,
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Radio,
  TextInput,
  Pagination,
  Drawer,
  DrawerContent,
  DrawerContentBody,
  DrawerPanelContent,
  DrawerHead,
  DrawerActions,
  DrawerCloseButton,
  EmptyState,
  EmptyStateVariant,
  EmptyStateBody
} from '@patternfly/react-core';
import { AlertGroup, Alert, AlertActionCloseButton, Popover } from '@patternfly/react-core';
 
import { Wizard, WizardStep, WizardHeader } from '@patternfly/react-core';
import { EllipsisVIcon, ExternalLinkAltIcon, FilterIcon, SyncAltIcon, CubesIcon } from '@patternfly/react-icons';
import { Table, Thead, Tbody, Tr, Th, Td } from '@patternfly/react-table';
import { useParams, useNavigate, Link, useSearchParams } from 'react-router-dom';
import { getGroups, getGroupsVersion, getGroupMembers } from '@app/utils/groupsStore';
import { allRoles as sharedRoles } from '@app/utils/rolesData';
import { getPartnerSharedGroups, getTrustedConnections } from '@app/utils/trustedOrganizationsStore';

type WorkspaceMeta = {
  name: string;
  description?: string;
  hierarchy: { name: string; path?: string }[];
};

const workspaceData: Record<string, WorkspaceMeta> = {
  'uxd': {
    name: 'Pinnacle Corp',
    hierarchy: [{ name: 'Pinnacle Corp' }],
  },
  'workspace-default': {
    name: 'Workspace default',
    hierarchy: [{ name: 'Pinnacle Corp', path: '/workspaces/uxd' }, { name: 'Workspace default' }],
  },
  'workspace-ungrouped-hosts': {
    name: 'Workspace Ungrouped Hosts',
    hierarchy: [{ name: 'Pinnacle Corp', path: '/workspaces/uxd' }, { name: 'Workspace default', path: '/workspaces/workspace-default' }, { name: 'Workspace Ungrouped Hosts' }],
  },
  'workspace-a': {
    name: 'Production',
    description: 'Workspace consisted of systems in the production environment.',
    hierarchy: [{ name: 'Pinnacle Corp', path: '/workspaces/uxd' }, { name: 'Workspace default', path: '/workspaces/workspace-default' }, { name: 'Production' }],
  },
  'workspace-b': {
    name: 'Sandbox',
    description: 'Workspace consisted of systems in the sandbox environment.',
    hierarchy: [{ name: 'Pinnacle Corp', path: '/workspaces/uxd' }, { name: 'Workspace default', path: '/workspaces/workspace-default' }, { name: 'Sandbox' }],
  },
  'workspace-c': {
    name: 'Preview',
    description: 'Workspace consisted of systems in the preview environment.',
    hierarchy: [{ name: 'Pinnacle Corp', path: '/workspaces/uxd' }, { name: 'Workspace default', path: '/workspaces/workspace-default' }, { name: 'Preview' }],
  },
};

type UserEntry = { name: string; org: string; username?: string; firstName?: string; lastName?: string };
type GrantedRow = { groupName: string; description: string; users: number; roles: number; lastModified: string; rolesList: string[]; usersList: UserEntry[]; orgName?: string };

const _u = {
  doejoe: { name: 'John Smith', org: 'Pinnacle Corp', username: 'jsmith', firstName: 'John', lastName: 'Smith' },
  admin: { name: 'Maria Williams', org: 'Pinnacle Corp', username: 'mwilliams', firstName: 'Maria', lastName: 'Williams' },
  normal: { name: 'Alex Garcia', org: 'Pinnacle Corp', username: 'agarcia', firstName: 'Alex', lastName: 'Garcia' },
  rbac: { name: 'Priya Chen', org: 'Pinnacle Corp', username: 'pchen', firstName: 'Priya', lastName: 'Chen' },
  viewer: { name: 'David Johnson', org: 'Pinnacle Corp', username: 'djohnson', firstName: 'David', lastName: 'Johnson' },
  workspaces: { name: 'Sarah Kumar', org: 'Pinnacle Corp', username: 'skumar', firstName: 'Sarah', lastName: 'Kumar' },
};

const initialGrantedByWorkspace: Record<string, GrantedRow[]> = {
  'workspace-a': [
    { groupName: 'Default admin access', description: 'This group contains all org admin use...', users: 2, roles: 2, lastModified: '28 Mar 2022', rolesList: ['User Access administrator', 'Cost administrator'], usersList: [_u.admin, _u.rbac] },
    { groupName: 'Compliance Admins', description: 'Manages compliance policies and audit...', users: 1, roles: 1, lastModified: '2 months ago', rolesList: ['Compliance administrator'], usersList: [_u.doejoe] },
    { groupName: 'Engineering Leads', description: 'Technical leads across all squads', users: 3, roles: 2, lastModified: '15 Jan 2026', rolesList: ['Inventory administrator', 'Remediations administrator'], usersList: [_u.admin, _u.normal, _u.viewer] },
  ],
  'uxd': [
    { groupName: 'Global Admins', description: 'Admin group for global operations', users: 2, roles: 3, lastModified: '01 Jun 2025', rolesList: ['User Access administrator', 'Cost administrator', 'Notifications administrator'], usersList: [_u.admin, _u.doejoe] },
    { groupName: 'Platform-SRE', description: 'Site reliability engineering team', users: 3, roles: 2, lastModified: '18 Mar 2026', rolesList: ['Inventory administrator', 'Remediations administrator'], usersList: [_u.workspaces, _u.rbac, _u.viewer] },
    { groupName: 'IAM-Reviewers', description: 'Identity and access management reviewers', users: 2, roles: 1, lastModified: '10 Dec 2025', rolesList: ['User Access viewer'], usersList: [_u.normal, _u.viewer] },
  ],
  'workspace-default': [
    { groupName: 'Default access', description: 'This group contains all users in your...', users: 6, roles: 2, lastModified: '06 May 2021', rolesList: ['Compliance viewer', 'Notifications viewer'], usersList: [_u.doejoe, _u.admin, _u.normal, _u.rbac, _u.viewer, _u.workspaces] },
    { groupName: 'Default admin access', description: 'This group contains all org admin use...', users: 2, roles: 1, lastModified: '28 Mar 2022', rolesList: ['User Access administrator'], usersList: [_u.admin, _u.rbac] },
  ],
  'workspace-ungrouped-hosts': [
    { groupName: 'Platform-SRE', description: 'Site reliability engineering team', users: 3, roles: 1, lastModified: '18 Mar 2026', rolesList: ['Inventory Hosts administrator'], usersList: [_u.workspaces, _u.rbac, _u.viewer] },
    { groupName: 'QA-Automation', description: 'Automated quality assurance runners', users: 2, roles: 1, lastModified: '25 May 2026', rolesList: ['Inventory Hosts viewer'], usersList: [_u.normal, _u.doejoe] },
  ],
  'workspace-b': [
    { groupName: 'Development Team Alpha', description: 'Front-end and back-end developers', users: 1, roles: 2, lastModified: '26 Mar 2026', rolesList: ['Content Template administrator', 'Remediations viewer'], usersList: [_u.doejoe] },
    { groupName: 'Compliance Auditors', description: 'Reviews audit logs and compliance rep...', users: 1, roles: 1, lastModified: '3 months ago', rolesList: ['Compliance viewer'], usersList: [_u.viewer] },
    { groupName: 'EnvironmentTesters', description: 'Staging and pre-prod environment testers', users: 3, roles: 1, lastModified: '22 Feb 2026', rolesList: ['Inventory Hosts viewer'], usersList: [_u.normal, _u.viewer, _u.workspaces] },
  ],
  'workspace-c': [
    { groupName: 'demo-local-v2__Child Group', description: 'Group for child workspace testing', users: 0, roles: 1, lastModified: '08 Apr 2026', rolesList: ['Content Template viewer'], usersList: [] },
    { groupName: 'demo-local-v2__Seeded Group', description: 'Controlled test group for search and ...', users: 0, roles: 1, lastModified: '08 Apr 2026', rolesList: ['Inventory Hosts viewer'], usersList: [] },
    { groupName: 'Automation Something', description: 'Automated pipeline runners', users: 2, roles: 2, lastModified: '10 days ago', rolesList: ['Notifications administrator', 'Malware detection viewer'], usersList: [_u.admin, _u.workspaces, { name: 'Red Hat Lightspeed Agent', org: 'Pinnacle Corp', username: 'rh-lightspeed-agent' }] },
  ],
};

const persistentGrantedStore: Record<string, GrantedRow[]> = {};

function getGrantedRows(wsKey: string): GrantedRow[] {
  if (!persistentGrantedStore[wsKey]) {
    persistentGrantedStore[wsKey] = [...(initialGrantedByWorkspace[wsKey] || [])];
  }
  return persistentGrantedStore[wsKey];
}

const Workspaces: React.FunctionComponent = () => {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const wsNavigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const wsMeta = workspaceData[workspaceId || 'workspace-a'] || workspaceData['workspace-a'];
  const [activeTabKey, setActiveTabKey] = React.useState<string | number>(0);
  const [roleTabKey, setRoleTabKey] = React.useState<string | number>(0);
  const [isMasterOpen, setIsMasterOpen] = React.useState(false);

  const handleTabClick = (event: React.MouseEvent<HTMLElement> | React.KeyboardEvent | MouseEvent, tabIndex: string | number) => {
    setActiveTabKey(tabIndex);
  };
  const handleRoleTabClick = (event: React.MouseEvent<HTMLElement> | React.KeyboardEvent | MouseEvent, tabIndex: string | number) => {
    setRoleTabKey(tabIndex);
  };

  // Grant access wizard
  const [isGrantWizardOpen, setIsGrantWizardOpen] = React.useState(false);

  React.useEffect(() => {
    if (searchParams.get('grantAccess') === 'true') {
      setIsGrantWizardOpen(true);
      searchParams.delete('grantAccess');
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);
  const [acceptChoice, setAcceptChoice] = React.useState<'accept' | 'reject' | null>(null);
  const [verifyEmail, setVerifyEmail] = React.useState<string>('');
  const myOrgName = 'Pinnacle Corp';
  const [grantWhere, setGrantWhere] = React.useState<'within' | 'outside' | null>(null);
  const [isTrustedOpen, setIsTrustedOpen] = React.useState(false);
  const [selectedTrustedOrg, setSelectedTrustedOrg] = React.useState<string | null>(null);
  const parentGrantedByWorkspace: Record<string, GrantedRow[]> = {
    'workspace-a': [
      { groupName: 'Global Admins', description: 'Admin group for global operations', users: 2, roles: 1, lastModified: '01 Jun 2025', rolesList: ['User Access administrator'], usersList: [_u.admin, _u.doejoe] },
      { groupName: 'Insights-PNQ', description: 'Insights product team members in PNQ', users: 3, roles: 1, lastModified: '07 Apr 2022', rolesList: ['Compliance viewer'], usersList: [_u.normal, _u.viewer, _u.workspaces] },
    ],
    'uxd': [],
    'workspace-default': [
      { groupName: 'Global Admins', description: 'Inherited admin group for global operations', users: 2, roles: 3, lastModified: '01 Jun 2025', rolesList: ['User Access administrator', 'Notifications administrator', 'Cost administrator'], usersList: [_u.admin, _u.doejoe] },
      { groupName: 'Platform-SRE', description: 'Inherited SRE team access', users: 3, roles: 1, lastModified: '18 Mar 2026', rolesList: ['Inventory administrator'], usersList: [_u.workspaces, _u.rbac, _u.viewer] },
    ],
    'workspace-ungrouped-hosts': [
      { groupName: 'Default access', description: 'Inherited default access from parent', users: 6, roles: 1, lastModified: '06 May 2021', rolesList: ['Compliance viewer'], usersList: [_u.doejoe, _u.admin, _u.normal, _u.rbac, _u.viewer, _u.workspaces] },
    ],
    'workspace-b': [
      { groupName: 'Default admin access', description: 'Inherited org admin access from parent', users: 2, roles: 1, lastModified: '28 Mar 2022', rolesList: ['User Access administrator'], usersList: [_u.admin, _u.rbac] },
    ],
    'workspace-c': [
      { groupName: 'OCM-Test-Group', description: 'Test group for OCM integration', users: 1, roles: 1, lastModified: '30 Nov 2025', rolesList: ['Compliance viewer'], usersList: [_u.doejoe] },
    ],
  };

  const wsKey = workspaceId || 'workspace-a';
  const [grantedRows, setGrantedRowsLocal] = React.useState<GrantedRow[]>(() => getGrantedRows(wsKey));
  const setGrantedRows = React.useCallback((updater: GrantedRow[] | ((prev: GrantedRow[]) => GrantedRow[])) => {
    setGrantedRowsLocal((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      persistentGrantedStore[wsKey] = next;
      return next;
    });
  }, [wsKey]);
  const [parentGrantedRows] = React.useState<GrantedRow[]>(parentGrantedByWorkspace[wsKey] || []);

  const groupNames = grantedRows.map((r) => r.groupName);
  const [selectedRowIds, setSelectedRowIds] = React.useState<Set<number>>(new Set());
  const areAllSelected = groupNames.length > 0 && selectedRowIds.size === groupNames.length;
  const areSomeSelected = selectedRowIds.size > 0 && selectedRowIds.size < groupNames.length;
  const onToggleAll = (checked: boolean) => {
    if (checked) setSelectedRowIds(new Set(groupNames.map((_, idx) => idx)));
    else setSelectedRowIds(new Set());
  };
  const onToggleRow = (idx: number, checked: boolean) => {
    setSelectedRowIds(prev => {
      const next = new Set(prev);
      if (checked) next.add(idx); else next.delete(idx);
      return next;
    });
  };

  const parentGroupNames = parentGrantedRows.map((r) => r.groupName);
  const [parentSelectedRowIds, setParentSelectedRowIds] = React.useState<Set<number>>(new Set());
  const areAllParentSelected = parentGroupNames.length > 0 && parentSelectedRowIds.size === parentGroupNames.length;
  const areSomeParentSelected = parentSelectedRowIds.size > 0 && parentSelectedRowIds.size < parentGroupNames.length;
  const [isParentMasterOpen, setIsParentMasterOpen] = React.useState(false);
  const onToggleAllParent = (checked: boolean) => {
    if (checked) setParentSelectedRowIds(new Set(parentGroupNames.map((_, idx) => idx)));
    else setParentSelectedRowIds(new Set());
  };
  const onToggleParentRow = (idx: number, checked: boolean) => {
    setParentSelectedRowIds(prev => {
      const next = new Set(prev);
      if (checked) next.add(idx); else next.delete(idx);
      return next;
    });
  };

  // Side panel state for group details
  const [isDetailsPanelOpen, setIsDetailsPanelOpen] = React.useState(false);
  const [detailsPanelRow, setDetailsPanelRow] = React.useState<GrantedRow | null>(null);
  const [detailsPanelTab, setDetailsPanelTab] = React.useState<string | number>(0);
  const [openAssignmentMenu, setOpenAssignmentMenu] = React.useState<number | null>(null);
  const [assignmentToEdit, setAssignmentToEdit] = React.useState<GrantedRow | null>(null);
  const [assignmentToRemove, setAssignmentToRemove] = React.useState<GrantedRow | null>(null);
  const [editedAssignmentRoles, setEditedAssignmentRoles] = React.useState<Set<string>>(new Set());
  const [editRoleFilter, setEditRoleFilter] = React.useState('');
  const [showSelectedEditRoles, setShowSelectedEditRoles] = React.useState(false);
  const [editRolesPage, setEditRolesPage] = React.useState(1);
  const [editRolesPerPage, setEditRolesPerPage] = React.useState(10);
  const editRoleOptions = React.useMemo(() => {
    const knownNames = new Set(sharedRoles.map(role => role.name));
    const missingRoles = (assignmentToEdit?.rolesList || [])
      .filter(name => !knownNames.has(name))
      .map(name => ({ id: name, name, description: '—', permissions: null, permissionDetails: [] }));
    return [...sharedRoles, ...missingRoles];
  }, [assignmentToEdit]);
  const editFilteredRoles = React.useMemo(() => {
    const term = editRoleFilter.trim().toLowerCase();
    return editRoleOptions.filter(role => role.name.toLowerCase().includes(term) && (!showSelectedEditRoles || editedAssignmentRoles.has(role.name)));
  }, [editRoleOptions, editRoleFilter, showSelectedEditRoles, editedAssignmentRoles]);
  const currentEditRolesPage = Math.min(editRolesPage, Math.max(1, Math.ceil(editFilteredRoles.length / editRolesPerPage)));
  const editRolePageRows = editFilteredRoles.slice((currentEditRolesPage - 1) * editRolesPerPage, currentEditRolesPage * editRolesPerPage);
  const editSelectedOnPage = editRolePageRows.filter(role => editedAssignmentRoles.has(role.name)).length;
  const openDetails = (row: GrantedRow) => {
    setDetailsPanelRow(row);
    setDetailsPanelTab(0);
    setIsDetailsPanelOpen(true);
  };
  const closeDetails = () => {
    setIsDetailsPanelOpen(false);
  };
  const activeTrustedConnections = getTrustedConnections().filter(connection => connection.status === 'Connected');
  const trustedOrgNames = activeTrustedConnections.map(connection => connection.organizationName);
  const _storeVersion = getGroupsVersion();
  const _storeGroups = getGroups();
  const defaultGroups = {
    names: _storeGroups.map(g => g.name),
    members: _storeGroups.map(g => g.members),
  };
  const groupDescriptions: Record<string, string> = Object.fromEntries(
    _storeGroups.map(g => [g.name, g.description])
  );
  const selectedConnection = activeTrustedConnections.find(connection => connection.organizationName === selectedTrustedOrg);
  const partnerGroups = selectedConnection ? getPartnerSharedGroups(selectedConnection.orgId) : [];
  const currentOrgGroups = grantWhere === 'outside'
    ? { names: partnerGroups.map(group => group.name), members: partnerGroups.map(group => group.members) }
    : defaultGroups;
  const wizardUserGroups = currentOrgGroups.names;
  const wizardMembers = currentOrgGroups.members;
  const [selectedWizardGroups, setSelectedWizardGroups] = React.useState<Set<number>>(new Set());
  const wizardAllSelected = wizardUserGroups.length > 0 && selectedWizardGroups.size === wizardUserGroups.length;
  const wizardSomeSelected = selectedWizardGroups.size > 0 && selectedWizardGroups.size < wizardUserGroups.length;
  const onWizardSelectAll = (checked: boolean) => {
    if (checked) setSelectedWizardGroups(new Set(wizardUserGroups.map((_, idx) => idx)));
    else setSelectedWizardGroups(new Set());
  };

  // Wizard step 3: roles table state — uses shared roles from the Roles page
  const allRoles = sharedRoles;
  const [roleFilter, setRoleFilter] = React.useState('');
  const [selectedRoles, setSelectedRoles] = React.useState<Set<string>>(new Set());
  const [rolesPage, setRolesPage] = React.useState(1);
  const [rolesPerPage, setRolesPerPage] = React.useState(10);
  const filteredRoles = React.useMemo(
    () => allRoles.filter(r => r.name.toLowerCase().includes(roleFilter.trim().toLowerCase())),
    [roleFilter]
  );
  const rolesStart = (rolesPage - 1) * rolesPerPage;
  const rolesPageRows = filteredRoles.slice(rolesStart, rolesStart + rolesPerPage);
  const rolesAllSelected = filteredRoles.length > 0 && selectedRoles.size === filteredRoles.length;
  const rolesSomeSelected = selectedRoles.size > 0 && selectedRoles.size < filteredRoles.length;
  const onToggleAllRoles = (checked: boolean) => {
    if (checked) setSelectedRoles(new Set(filteredRoles.map(r => r.name)));
    else setSelectedRoles(new Set());
  };
  const onToggleRoleRow = (roleName: string, checked: boolean) => {
    setSelectedRoles(prev => {
      const next = new Set(prev);
      if (checked) next.add(roleName); else next.delete(roleName);
      return next;
    });
  };
  const onWizardToggleRow = (idx: number, checked: boolean) => {
    setSelectedWizardGroups(prev => {
      const next = new Set(prev);
      if (checked) next.add(idx); else next.delete(idx);
      return next;
    });
  };

  // Toasts for success messages
  type ToastItem = { id: number; title: string; description?: React.ReactNode };
  const [toasts, setToasts] = React.useState<ToastItem[]>([]);
  const addToast = (title: string, description?: React.ReactNode) => {
    setToasts(prev => [
      ...prev,
      { id: Date.now() + Math.floor(Math.random() * 1000), title, description }
    ]);
  };
  const removeToast = (id: number) => setToasts(prev => prev.filter(t => t.id !== id));

  return (
    <>
      {/* Toasts */}
      <AlertGroup isToast isLiveRegion>
        {toasts.map(t => (
          <Alert key={t.id} variant="success" title={t.title} actionClose={<AlertActionCloseButton onClose={() => removeToast(t.id)} />}>
            {t.description}
          </Alert>
        ))}
      </AlertGroup>
      {assignmentToEdit && (
        <Modal isOpen onClose={() => setAssignmentToEdit(null)} variant="large" aria-label="Edit access wizard" className="trusted-wizard-modal">
          <Wizard
            onClose={() => setAssignmentToEdit(null)}
            onSave={() => {
              const updated = { ...assignmentToEdit, rolesList: Array.from(editedAssignmentRoles), roles: editedAssignmentRoles.size, lastModified: 'Just now' };
              setGrantedRows(previous => previous.map(row => row === assignmentToEdit ? updated : row));
              if (detailsPanelRow === assignmentToEdit) setDetailsPanelRow(updated);
              setAssignmentToEdit(null);
              addToast(`Access for ${assignmentToEdit.groupName} was updated.`);
            }}
            header={
              <WizardHeader
                title={`Edit access for ${assignmentToEdit.groupName}`}
                description="Review and update access."
                onClose={() => setAssignmentToEdit(null)}
              />
            }
            startIndex={1}
          >
          <WizardStep id="edit-access-roles" name="Select role(s)" footer={{ isBackHidden: true, isNextDisabled: editedAssignmentRoles.size === 0 }}>
            <div style={{ padding: 16 }}>
            <Title headingLevel="h3" size="lg">Select role(s)</Title>
            <p style={{ marginTop: 8 }}>Select one or more roles to link to this group.</p>
            <Toolbar>
              <ToolbarContent>
                <ToolbarItem>
                  <SearchInput
                    aria-label="Filter roles by name"
                    placeholder="Filter by role name"
                    value={editRoleFilter}
                    onChange={(_event, value) => { setEditRoleFilter(value); setEditRolesPage(1); }}
                    onClear={() => { setEditRoleFilter(''); setEditRolesPage(1); }}
                  />
                </ToolbarItem>
                <ToolbarItem>
                  <ToggleGroup aria-label="Filter roles by selection">
                    <ToggleGroupItem text="All" isSelected={!showSelectedEditRoles} onChange={() => { setShowSelectedEditRoles(false); setEditRolesPage(1); }} />
                    <ToggleGroupItem text="Selected" isSelected={showSelectedEditRoles} onChange={() => { setShowSelectedEditRoles(true); setEditRolesPage(1); }} />
                  </ToggleGroup>
                </ToolbarItem>
                <ToolbarItem variant="pagination" align={{ default: 'alignEnd' }}>
                  <Pagination
                    itemCount={editFilteredRoles.length}
                    page={currentEditRolesPage}
                    perPage={editRolesPerPage}
                    onSetPage={(_event, page) => setEditRolesPage(page)}
                    onPerPageSelect={(_event, perPage) => { setEditRolesPerPage(perPage); setEditRolesPage(1); }}
                    isCompact
                  />
                </ToolbarItem>
              </ToolbarContent>
            </Toolbar>
            <Table aria-label="Roles available for access" variant="compact" style={{ tableLayout: 'fixed' }}>
              <Thead>
                <Tr>
                  <Th width={10}>
                    <Checkbox
                      id="edit-select-page-roles"
                      aria-label="Select all roles on this page"
                      isChecked={editSelectedOnPage === 0 ? false : editSelectedOnPage === editRolePageRows.length ? true : null}
                      isDisabled={editRolePageRows.length === 0}
                      onChange={(_event, checked) => setEditedAssignmentRoles(previous => {
                        const next = new Set(previous);
                        editRolePageRows.forEach(role => { if (checked) next.add(role.name); else next.delete(role.name); });
                        return next;
                      })}
                    />
                  </Th>
                  <Th width={25}>Name</Th>
                  <Th width={50}>Description</Th>
                  <Th width={15}>Permissions</Th>
                </Tr>
              </Thead>
              <Tbody>
                {editRolePageRows.map((role, index) => (
                  <Tr key={role.id}>
                    <Td>
                      <Checkbox
                        id={`edit-role-${index}`}
                        aria-label={`Select ${role.name}`}
                        isChecked={editedAssignmentRoles.has(role.name)}
                        onChange={(_event, checked) => setEditedAssignmentRoles(previous => {
                          const next = new Set(previous);
                          if (checked) next.add(role.name); else next.delete(role.name);
                          return next;
                        })}
                      />
                    </Td>
                    <Td dataLabel="Name">{role.name}</Td>
                    <Td dataLabel="Description">{role.description}</Td>
                    <Td dataLabel="Permissions">
                      {role.permissions === null ? '—' : (
                        <Popover
                          headerContent={`Permissions for ${role.name}`}
                          bodyContent={<div>{role.permissionDetails.map((permission, i) => (
                            <div key={i}>{permission.application}:{permission.resourceType}:{permission.operation}</div>
                          ))}</div>}
                        >
                          <Button variant="link" isInline>{role.permissions}</Button>
                        </Popover>
                      )}
                    </Td>
                  </Tr>
                ))}
                {editRolePageRows.length === 0 && (
                  <Tr><Td colSpan={4}>{showSelectedEditRoles && !editRoleFilter.trim() ? 'No roles selected.' : 'No roles match your search.'}</Td></Tr>
                )}
              </Tbody>
            </Table>
            </div>
          </WizardStep>
          <WizardStep id="edit-access-review" name="Review" isDisabled={editedAssignmentRoles.size === 0} footer={{ nextButtonText: 'Submit' }}>
            <div style={{ padding: 16 }}>
              <Title headingLevel="h3" size="lg">Review</Title>
              <p style={{ marginTop: 8 }}>Review the access changes before submitting.</p>
              <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', rowGap: 12, marginTop: 16 }}>
                <div style={{ fontWeight: 700 }}>Organization</div>
                <div>{assignmentToEdit.orgName || myOrgName}</div>
                <div style={{ fontWeight: 700 }}>Workspace</div>
                <div>{wsMeta.name}</div>
                <div style={{ fontWeight: 700 }}>Group</div>
                <div>{assignmentToEdit.groupName}</div>
                <div style={{ fontWeight: 700 }}>Role(s)</div>
                <div>{Array.from(editedAssignmentRoles).join(', ')}</div>
              </div>
            </div>
          </WizardStep>
          </Wizard>
        </Modal>
      )}
      {assignmentToRemove && (
        <Modal isOpen onClose={() => setAssignmentToRemove(null)} variant="small" aria-label="Remove access confirmation">
          <ModalHeader title={`Remove access for ${assignmentToRemove.groupName}?`} />
          <ModalBody>
            Once the access is removed, each principal in {assignmentToRemove.groupName} will lose the access this assignment grants to {wsMeta.name}&apos;s resources.
          </ModalBody>
          <ModalFooter>
            <Button variant="danger" onClick={() => {
              setGrantedRows(previous => previous.filter(row => row !== assignmentToRemove));
              if (detailsPanelRow === assignmentToRemove) closeDetails();
              setAssignmentToRemove(null);
              addToast(`Access for ${assignmentToRemove.groupName} was removed.`);
            }}>Remove access</Button>
            <Button variant="link" onClick={() => setAssignmentToRemove(null)}>Cancel</Button>
          </ModalFooter>
        </Modal>
      )}
      <PageSection hasBodyWrapper={false}>
        <Breadcrumb>
          <BreadcrumbItem>Identity & Access Management</BreadcrumbItem>
          <BreadcrumbItem>User Access</BreadcrumbItem>
          <BreadcrumbItem render={() => <Link to="/workspaces">Workspaces</Link>} />
          <BreadcrumbItem isActive>{wsMeta.name}</BreadcrumbItem>
        </Breadcrumb>
      </PageSection>
      
      {isGrantWizardOpen && (
        <Modal isOpen onClose={() => setIsGrantWizardOpen(false)} variant="large" aria-label="Grant access wizard" className="trusted-wizard-modal">
          <Wizard
            onClose={() => setIsGrantWizardOpen(false)}
            onSave={() => {
              const orgName = grantWhere === 'outside' && selectedTrustedOrg ? selectedTrustedOrg : myOrgName;
              const storeGroupsList = getGroups();
              const newRows: GrantedRow[] = Array.from(selectedWizardGroups).map(idx => {
                const groupName = wizardUserGroups[idx];
                const storeGroup = grantWhere === 'within' ? storeGroupsList.find(g => g.name === groupName) : undefined;
                let users: UserEntry[] = [];
                if (storeGroup) {
                  const members = getGroupMembers(storeGroup.id);
                  members.users.forEach(u => users.push({ name: `${u.firstName} ${u.lastName}`, org: orgName, username: u.username, firstName: u.firstName, lastName: u.lastName }));
                  members.serviceAccounts.forEach(sa => users.push({ name: sa.name, org: orgName, username: sa.name, firstName: sa.name, lastName: '' }));
                  members.agents.forEach(a => users.push({ name: a.name, org: orgName, username: a.name, firstName: a.name, lastName: '' }));
                }
                if (users.length === 0) {
                  const memberCount = wizardMembers[idx] ?? 1;
                  const mockFirstNames = ['Alex', 'Jordan', 'Taylor', 'Morgan', 'Casey', 'Riley', 'Avery', 'Jamie', 'Quinn', 'Sage', 'Dakota', 'Skyler'];
                  const mockLastNames = ['Chen', 'Patel', 'Kim', 'Lopez', 'Singh', 'Nguyen', 'Müller', 'Tanaka', 'Costa', 'Johansson', 'Ali', 'Novak'];
                  users = Array.from({ length: memberCount }).map((_, i) => ({
                    name: `${mockFirstNames[(idx * 3 + i) % mockFirstNames.length]} ${mockLastNames[(idx * 5 + i) % mockLastNames.length]}`,
                    org: orgName,
                  }));
                }
                return {
                  groupName,
                  description: groupDescriptions[groupName] || 'User group for workspace access',
                  users: users.length,
                  roles: selectedRoles.size || 1,
                  lastModified: 'Just now',
                  rolesList: Array.from(selectedRoles),
                  usersList: users,
                  orgName,
                };
              });
              setGrantedRows(prev => [...prev, ...newRows]);
              const firstGroupIdx = Array.from(selectedWizardGroups)[0];
              const groupName = typeof firstGroupIdx === 'number' ? wizardUserGroups[firstGroupIdx] : 'selected group';
              addToast(`You successfully granted access to ${groupName}.`);
              setIsGrantWizardOpen(false);
            }}
            header={
              <WizardHeader
                title={`Grant access to ${wsMeta.name}`}
                description="Review and configure access."
                onClose={() => setIsGrantWizardOpen(false)}
              />
            }
            startIndex={1}
          >
            <WizardStep id="grant-step-1" name="Where are you granting access?" footer={{ isBackHidden: true, isNextDisabled: grantWhere === null || (grantWhere === 'outside' && !selectedTrustedOrg) }}>
              <div style={{ padding: 16 }}>
                <Title headingLevel="h3" size="lg">Where are you granting access?</Title>
                <p style={{ marginTop: 8 }}>Select where you wish to grant access.</p>
                <div style={{ marginTop: 16 }}>
                  <Radio
                    id="grant-where-within"
                    name="grant-where"
                    isChecked={grantWhere === 'within'}
                    onChange={() => { setGrantWhere('within'); setSelectedWizardGroups(new Set()); }}
                    label={`Within ${myOrgName} organization`}
                  />
                  <Radio
                    id="grant-where-outside"
                    name="grant-where"
                    isChecked={grantWhere === 'outside'}
                    onChange={() => { setGrantWhere('outside'); setSelectedWizardGroups(new Set()); }}
                    label={`Outside of this organization`}
                    style={{ marginTop: 0 }}
                  />
                </div>

                <div style={{ marginTop: 16 }}>
                  <Title headingLevel="h4" size="md" style={{ fontWeight: 700 }}>Select a trusted organization</Title>
                  <div style={{ marginTop: 8 }}>
                    <Dropdown
                      isOpen={isTrustedOpen}
                      onOpenChange={setIsTrustedOpen}
                      onSelect={(_e, itemId) => {
                        const name = String(itemId ?? '');
                        if (name) { setSelectedTrustedOrg(name); setSelectedWizardGroups(new Set()); }
                        setIsTrustedOpen(false);
                      }}
                      toggle={(toggleRef) => (
                        <MenuToggle
                          ref={toggleRef}
                          isExpanded={isTrustedOpen}
                          isDisabled={grantWhere !== 'outside'}
                          style={{ width: '100%', justifyContent: 'space-between' }}
                          onClick={() => grantWhere === 'outside' && setIsTrustedOpen((prev) => !prev)}
                        >
                          {selectedTrustedOrg || 'Choose an organization'}
                        </MenuToggle>
                    )}
                    popperProps={{ appendTo: () => document.body }}
                    >
                      <DropdownList>
                        {trustedOrgNames.map((name) => (
                          <DropdownItem key={name} itemId={name} isSelected={selectedTrustedOrg === name}>
                            {name}
                          </DropdownItem>
                        ))}
                      </DropdownList>
                    </Dropdown>
                  </div>
                  <p style={{ marginTop: 8, color: 'var(--pf-v6-global--palette--black-700)' }}>
                    Don’t see the trusted org you need? 
                    <Link to="/organization/trusted-organizations?tab=pending-requests">Check the pending trusted organization connection requests.</Link>
                  </p>
                </div>
            </div>
            </WizardStep>
            <WizardStep id="grant-step-2" name="Select user group(s)" isDisabled={grantWhere === null || (grantWhere === 'outside' && !selectedTrustedOrg)} footer={{ isNextDisabled: selectedWizardGroups.size === 0 }}>
              <div className={grantWhere === 'outside' && wizardUserGroups.length === 0 ? 'grant-access-empty-content' : undefined} style={{ padding: 16 }}>
                <Title headingLevel="h3" size="lg">Select user group(s) you want to grant access to</Title>
                {grantWhere === 'outside' && wizardUserGroups.length === 0 ? (
                  <EmptyState variant={EmptyStateVariant.sm} headingLevel="h4" icon={CubesIcon} titleText="No shared user groups">
                    <EmptyStateBody>
                      {selectedTrustedOrg} has not shared any user groups with your organization. Ask an administrator at {selectedTrustedOrg} to share a user group before granting access.
                    </EmptyStateBody>
                  </EmptyState>
                ) : (
                  <>
                <p style={{ marginTop: 8 }}>
                  {grantWhere === 'outside' ? (
                    `Select the user groups shared by ${selectedTrustedOrg} that you want to grant access to.`
                  ) : (
                    <>Select the user group(s) you wish to grant access to. If you don’t see the group you wish to select, you must create a new group in
                      {' '}<a href="#">User and user groups</a>{' '}<ExternalLinkAltIcon style={{ verticalAlign: 'middle' }} /></>
                  )}
                </p>
                <div style={{ marginTop: 12, display: 'flex', gap: 8, alignItems: 'center' }}>
                  <Dropdown
                    isOpen={false}
                    onOpenChange={() => {}}
                    toggle={(toggleRef) => (
                      <MenuToggle ref={toggleRef} isExpanded={false} icon={<FilterIcon />} style={{ minWidth: 160 }}>
                        User group name
                      </MenuToggle>
                    )}
                  >
                    <DropdownList>
                      <DropdownItem>User group name</DropdownItem>
                    </DropdownList>
                  </Dropdown>
                  <SearchInput aria-label="Filter by User group name" placeholder="Filter by User group name" value={''} onChange={() => {}} onClear={() => {}} />
                  {grantWhere !== 'outside' && <Button variant="primary" icon={<ExternalLinkAltIcon />} iconPosition="end">Add group</Button>}
                  <Button variant="plain" aria-label="refresh"><SyncAltIcon /></Button>
                </div>
                <div style={{ marginTop: 12 }}>
                  <Table aria-label="Select user groups table" variant="compact">
                    <Thead>
                      <Tr>
                        <Th>
                          <Checkbox
                            id="wizard-ug-select-all"
                            aria-label="Select all user groups"
                            isChecked={wizardAllSelected}
                            onChange={(_e, checked) => onWizardSelectAll(!!checked)}
                          />
                        </Th>
                        <Th>User group name</Th>
                        <Th>Members</Th>
                      </Tr>
                    </Thead>
                    <Tbody>
                      {wizardUserGroups.map((name, idx) => (
                        <Tr key={name}>
                          <Td>
                            <Checkbox
                              id={`sel-ug-${idx}`}
                              aria-label={`Select ${name}`}
                              isChecked={selectedWizardGroups.has(idx)}
                              onChange={(_e, checked) => onWizardToggleRow(idx, !!checked)}
                            />
                          </Td>
                          <Td>{name}</Td>
                          <Td>{wizardMembers[idx]}</Td>
                        </Tr>
                      ))}
                    </Tbody>
                  </Table>
                </div>
                  </>
                )}
              </div>
            </WizardStep>
            <WizardStep id="grant-step-3" name="Select role(s)" isDisabled={grantWhere === null || (grantWhere === 'outside' && !selectedTrustedOrg) || selectedWizardGroups.size === 0} footer={{ isNextDisabled: selectedRoles.size === 0 }}>
              <div style={{ padding: 16 }}>
                <Title headingLevel="h3" size="lg">Select role(s)</Title>
                <p style={{ marginTop: 8 }}>Select one or more roles to link to this group.</p>
                <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <SearchInput aria-label="Filter by role name" placeholder="Filter by role name" value={roleFilter} onChange={(_e, v) => setRoleFilter(v)} onClear={() => setRoleFilter('')} />
                  <div style={{ marginLeft: 'auto' }}>
                    <span style={{ marginRight: 8 }}> {rolesStart + 1} - {Math.min(rolesStart + rolesPerPage, filteredRoles.length)} of {filteredRoles.length} </span>
                    <Pagination
                      itemCount={filteredRoles.length}
                      perPage={rolesPerPage}
                      page={rolesPage}
                      onSetPage={(_e, p) => setRolesPage(p)}
                      onPerPageSelect={(_e, pp) => { setRolesPerPage(pp); setRolesPage(1); }}
                      variant="top"
                      isCompact
                    />
                  </div>
                </div>
                <div style={{ marginTop: 12 }}>
                  <Table aria-label="Select roles table" variant="compact">
                    <Thead>
                      <Tr>
                        <Th>
                          <Checkbox
                            id="roles-select-all"
                            aria-label="Select all roles"
                            isChecked={rolesAllSelected}
                            onChange={(_e, checked) => onToggleAllRoles(!!checked)}
                          />
                        </Th>
                        <Th width={20}>Name</Th>
                        <Th width={50}>Description</Th>
                        <Th width={15}>Permissions</Th>
                      </Tr>
                    </Thead>
                    <Tbody>
                      {rolesPageRows.map((role) => {
                        return (
                          <Tr key={role.name} style={{ verticalAlign: 'middle' }}>
                            <Td>
                              <Checkbox id={`role-${role.name}`} aria-label={`Select ${role.name}`} isChecked={selectedRoles.has(role.name)} onChange={(_e, checked) => onToggleRoleRow(role.name, !!checked)} />
                            </Td>
                            <Td>{role.name}</Td>
                            <Td style={{ whiteSpace: 'normal', wordBreak: 'break-word' }}>{role.description}</Td>
                            <Td>
                              <Popover
                                headerContent={`Permissions for ${role.name}`}
                                bodyContent={
                                  <div>
                                    {role.permissionDetails.map((p, i) => (
                                      <div key={i} style={{ padding: '4px 0' }}>{p.application}:{p.resourceType}:{p.operation}</div>
                                    ))}
                                  </div>
                                }
                              >
                                <Button variant="link" isInline>{role.permissions}</Button>
                              </Popover>
                            </Td>
                          </Tr>
                        );
                      })}
                    </Tbody>
                  </Table>
                </div>
              </div>
            </WizardStep>
            <WizardStep id="grant-step-4" name="Review" isDisabled={grantWhere === null || (grantWhere === 'outside' && !selectedTrustedOrg) || selectedWizardGroups.size === 0 || selectedRoles.size === 0} footer={{ nextButtonText: 'Submit' }}>
              <div style={{ padding: 16 }}>
                <Title headingLevel="h3" size="lg">Review</Title>
                <p style={{ marginTop: 8 }}>
                  Granting access {grantWhere === 'outside' ? 'outside of this organization' : 'within this organization'}
                </p>
                <div style={{ marginTop: 16 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', rowGap: 12 }}>
                    <div style={{ fontWeight: 700 }}>Trusted Org</div>
                    <div>{grantWhere === 'outside' ? (selectedTrustedOrg || '-') : myOrgName}</div>
                    <div style={{ fontWeight: 700 }}>Group(s)</div>
                    <div>{Array.from(selectedWizardGroups).sort((a,b)=>a-b).map(idx => wizardUserGroups[idx]).join(', ') || '-'}</div>
                    <div style={{ fontWeight: 700 }}>Role(s)</div>
                    <div>{Array.from(selectedRoles).join(', ') || '-'}</div>
                  </div>
                </div>
              </div>
            </WizardStep>
          </Wizard>
        </Modal>
      )}

      {/* Details side panel removed by request */}

      <PageSection hasBodyWrapper={false}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <Title headingLevel="h1" size="2xl">{wsMeta.name}</Title>
            <Content>
              <p style={{ margin: 0, color: '#6a6e73' }}>{(wsMeta as any).description || 'Manage workspace details and settings.'}</p>
              <p style={{ marginTop: '4px', color: '#6a6e73' }}>
                <strong>Workspace Hierarchy:</strong>{' '}
                {wsMeta.hierarchy.map((item, idx) => (
                  <React.Fragment key={idx}>
                    {idx > 0 && <span>{' '}&gt;&nbsp;</span>}
                    {item.path ? (
                      <Button variant="link" isInline style={{ fontWeight: 700, padding: 0 }} onClick={() => wsNavigate(item.path!)}>{item.name}</Button>
                    ) : (
                      <span>{item.name}</span>
                    )}
                  </React.Fragment>
                ))}
              </p>
            </Content>
          </div>
          <Button variant="primary" style={{ marginRight: 16 }} onClick={() => {
            setGrantWhere(null);
            setSelectedTrustedOrg(null);
            setSelectedWizardGroups(new Set());
            setSelectedRoles(new Set());
            setRoleFilter('');
            setRolesPage(1);
            setIsGrantWizardOpen(true);
          }}>Grant access</Button>
        </div>
      </PageSection>
      
      <PageSection hasBodyWrapper={false} isFilled style={{ paddingTop: 0 }}>
        <Tabs activeKey={activeTabKey} onSelect={handleTabClick}>
          <Tab eventKey={0} title={<TabTitleText>Role assignments</TabTitleText>}>
            <PageSection style={{ paddingTop: 8, paddingBottom: 0 }}>
              <Tabs activeKey={roleTabKey} onSelect={handleRoleTabClick}>
                <Tab eventKey={0} title={<TabTitleText>Roles assigned in this workspace</TabTitleText>}>
                 <Drawer isExpanded={isDetailsPanelOpen} isInline={false} position="right" style={{ minHeight: 'calc(100vh - 220px)' }}>
                  <DrawerContent
                    panelContent={
                      <DrawerPanelContent hasNoBorder defaultSize="400px" style={{ display: 'flex', flexDirection: 'column', boxShadow: isDetailsPanelOpen ? '-10px 0 9px -8px rgba(41, 41, 41, 0.15)' : 'none' }}>
                        <DrawerHead>
                          <Title headingLevel="h2" size="lg">{detailsPanelRow?.groupName}</Title>
                          <DrawerActions>
                            <Dropdown
                              isOpen={false}
                              onOpenChange={() => {}}
                              toggle={(toggleRef) => (
                                <MenuToggle ref={toggleRef} aria-label="Panel actions" variant="plain">
                                  <EllipsisVIcon />
                                </MenuToggle>
                              )}
                              popperProps={{ position: 'right' }}
                            >
                              <DropdownList>
                                <DropdownItem>Edit</DropdownItem>
                                <DropdownItem>Remove</DropdownItem>
                              </DropdownList>
                            </Dropdown>
                            <DrawerCloseButton onClick={closeDetails} />
                          </DrawerActions>
                        </DrawerHead>
                        <DrawerContentBody>
                          <Tabs activeKey={detailsPanelTab} onSelect={(_e, key) => setDetailsPanelTab(key)}>
                            <Tab eventKey={0} title={<TabTitleText>Roles</TabTitleText>}>
                              <div style={{ padding: '16px 0' }}>
                                <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 8, paddingRight: 4 }}>
                                  <Pagination
                                    itemCount={detailsPanelRow?.rolesList?.length || 0}
                                    perPage={5}
                                    page={1}
                                    onSetPage={() => {}}
                                    onPerPageSelect={() => {}}
                                    isCompact
                                  />
                                </div>
                                <Table aria-label="Roles for group" variant="compact">
                                  <Thead>
                                    <Tr>
                                      <Th>Roles</Th>
                                    </Tr>
                                  </Thead>
                                  <Tbody>
                                    {(detailsPanelRow?.rolesList || []).map((role, i) => (
                                      <Tr key={i}>
                                        <Td>
                                          <Button variant="link" isInline>{role}</Button>
                                        </Td>
                                      </Tr>
                                    ))}
                                  </Tbody>
                                </Table>
                                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8, paddingRight: 4 }}>
                                  <Pagination
                                    itemCount={detailsPanelRow?.rolesList?.length || 0}
                                    perPage={5}
                                    page={1}
                                    onSetPage={() => {}}
                                    onPerPageSelect={() => {}}
                                  />
                                </div>
                              </div>
                            </Tab>
                            <Tab eventKey={1} title={<TabTitleText>Users</TabTitleText>}>
                              <div style={{ padding: '16px 0' }}>
                                <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 8, paddingRight: 4 }}>
                                  <Pagination
                                    itemCount={detailsPanelRow?.usersList?.length || 0}
                                    perPage={5}
                                    page={1}
                                    onSetPage={() => {}}
                                    onPerPageSelect={() => {}}
                                    isCompact
                                  />
                                </div>
                                <Table aria-label="Users in group" variant="compact">
                                  <Thead>
                                    <Tr>
                                      <Th>Username</Th>
                                      <Th>First name</Th>
                                      <Th>Last name</Th>
                                    </Tr>
                                  </Thead>
                                  <Tbody>
                                    {(detailsPanelRow?.usersList || []).map((user, i) => {
                                      const nameParts = user.name.split(' ');
                                      const firstName = user.firstName || nameParts[0] || '';
                                      const lastName = user.lastName || nameParts.slice(1).join(' ') || '';
                                      const username = user.username || firstName.toLowerCase() + lastName.toLowerCase().replace(/\s/g, '');
                                      return (
                                        <Tr key={i}>
                                          <Td dataLabel="Username">{username}</Td>
                                          <Td dataLabel="First name">{firstName}</Td>
                                          <Td dataLabel="Last name">{lastName}</Td>
                                        </Tr>
                                      );
                                    })}
                                  </Tbody>
                                </Table>
                                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8, paddingRight: 4 }}>
                                  <Pagination
                                    itemCount={detailsPanelRow?.usersList?.length || 0}
                                    perPage={5}
                                    page={1}
                                    onSetPage={() => {}}
                                    onPerPageSelect={() => {}}
                                  />
                                </div>
                              </div>
                            </Tab>
                          </Tabs>
                          <div style={{ padding: '16px' }}>
                            <Button variant="secondary">Edit access for this workspace</Button>
                          </div>
                        </DrawerContentBody>
                      </DrawerPanelContent>
                    }
                  >
                   <DrawerContentBody>
                  <PageSection style={{ paddingTop: 8, paddingBottom: 0 }}>
                    <Toolbar style={{ marginTop: 16 }}>
                      <ToolbarContent>
                        <ToolbarGroup variant="filter-group">
                          <ToolbarItem>
                            <Dropdown
                              isOpen={isMasterOpen}
                              onOpenChange={setIsMasterOpen}
                              toggle={(toggleRef) => (
                                <MenuToggle ref={toggleRef} isExpanded={isMasterOpen} icon={<FilterIcon />}>
                                  Filter by user group
                                </MenuToggle>
                              )}
                            >
                              <DropdownList>
                                <DropdownItem onClick={() => setIsMasterOpen(false)}>User group</DropdownItem>
                                <DropdownItem onClick={() => setIsMasterOpen(false)}>Organization name</DropdownItem>
                              </DropdownList>
                            </Dropdown>
                          </ToolbarItem>
                          <ToolbarItem>
                            <SearchInput aria-label="Filter by user group" placeholder="Filter by user group" value="" onChange={() => {}} onClear={() => {}} />
                          </ToolbarItem>
                        </ToolbarGroup>
                        <ToolbarItem variant="pagination" align={{ default: 'alignEnd' }}>
                          <Pagination
                            itemCount={grantedRows.length}
                            perPage={20}
                            page={1}
                            onSetPage={() => {}}
                            onPerPageSelect={() => {}}
                            isCompact
                          />
                        </ToolbarItem>
                      </ToolbarContent>
                    </Toolbar>
                  </PageSection>
                  <PageSection style={{ paddingTop: 0 }}>
                    <div style={{ overflowX: 'auto' }}>
                    <Table aria-label="Role assignment groups table" style={{ minWidth: 900, tableLayout: 'fixed' }}>
                      <Thead>
                        <Tr>
                          <Th width={25} sort={{ sortBy: { index: 0, direction: 'asc' }, onSort: () => {}, columnIndex: 0 }}>User group name</Th>
                          <Th width={25}>Description</Th>
                          <Th width={15} sort={{ sortBy: { index: 0, direction: 'asc' }, onSort: () => {}, columnIndex: 2 }}>Users</Th>
                          <Th width={15} sort={{ sortBy: { index: 0, direction: 'asc' }, onSort: () => {}, columnIndex: 3 }}>Roles</Th>
                          <Th width={20} sort={{ sortBy: { index: 0, direction: 'asc' }, onSort: () => {}, columnIndex: 4 }}>Last modified</Th>
                          <Th aria-label="Row actions" style={{ width: 56 }}><span className="pf-v6-screen-reader">Row actions</span></Th>
                        </Tr>
                      </Thead>
                      <Tbody>
                        {grantedRows.map((row, idx) => (
                          <Tr
                            key={`${row.groupName}-${idx}`}
                            isClickable
                            isRowSelected={detailsPanelRow?.groupName === row.groupName && isDetailsPanelOpen}
                            onRowClick={() => openDetails(row)}
                          >
                            <Td dataLabel="User group name">{row.groupName}</Td>
                            <Td dataLabel="Description" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '520px' }}>
                              {row.description}
                            </Td>
                            <Td dataLabel="Users">{row.users}</Td>
                            <Td dataLabel="Roles">{row.roles}</Td>
                            <Td dataLabel="Last modified">{row.lastModified}</Td>
                            <Td isActionCell onClick={(event) => event.stopPropagation()}>
                              <Dropdown
                                isOpen={openAssignmentMenu === idx}
                                onOpenChange={(isOpen) => { if (!isOpen) setOpenAssignmentMenu(null); }}
                                toggle={(toggleRef) => (
                                  <MenuToggle
                                    ref={toggleRef}
                                    aria-label={`Row actions for ${row.groupName}`}
                                    variant="plain"
                                    isExpanded={openAssignmentMenu === idx}
                                    onClick={() => setOpenAssignmentMenu(openAssignmentMenu === idx ? null : idx)}
                                  >
                                    <EllipsisVIcon />
                                  </MenuToggle>
                                )}
                                popperProps={{ position: 'right', appendTo: () => document.body }}
                              >
                                <DropdownList>
                                  <DropdownItem onClick={(event) => { event.stopPropagation(); setOpenAssignmentMenu(null); setAssignmentToEdit(row); setEditedAssignmentRoles(new Set(row.rolesList)); setEditRoleFilter(''); setShowSelectedEditRoles(false); setEditRolesPage(1); setEditRolesPerPage(10); }}>
                                    Edit access
                                  </DropdownItem>
                                  <DropdownItem onClick={(event) => { event.stopPropagation(); setOpenAssignmentMenu(null); setAssignmentToRemove(row); }}>
                                    Remove access
                                  </DropdownItem>
                                </DropdownList>
                              </Dropdown>
                            </Td>
                          </Tr>
                        ))}
                      </Tbody>
                    </Table>
                    </div>
                  </PageSection>
                   </DrawerContentBody>
                  </DrawerContent>
                 </Drawer>
                </Tab>
                <Tab eventKey={1} title={<TabTitleText>Roles assigned in parent workspaces</TabTitleText>}>
                  <PageSection style={{ paddingTop: 8, paddingBottom: 0 }}>
                    <Toolbar style={{ marginTop: 16 }}>
                      <ToolbarContent>
                        <ToolbarItem>
                          <Dropdown
                            isOpen={isParentMasterOpen}
                            onOpenChange={setIsParentMasterOpen}
                            toggle={(toggleRef) => (
                              <MenuToggle ref={toggleRef} isExpanded={isParentMasterOpen}>
                                <Checkbox
                                  id="parent-toolbar-master-checkbox"
                                  aria-label="Select"
                                  isChecked={areAllParentSelected}
                                  onChange={(_e, checked) => onToggleAllParent(!!checked)}
                                />
                              </MenuToggle>
                            )}
                          >
                            <DropdownList>
                              <DropdownItem onClick={() => { onToggleAllParent(true); setIsParentMasterOpen(false); }}>Select all</DropdownItem>
                              <DropdownItem onClick={() => { onToggleAllParent(false); setIsParentMasterOpen(false); }}>Deselect all</DropdownItem>
                            </DropdownList>
                          </Dropdown>
                        </ToolbarItem>
                        <ToolbarItem style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                          <Dropdown
                            isOpen={false}
                            onOpenChange={() => {}}
                            toggle={(toggleRef) => (
                              <MenuToggle ref={toggleRef} isExpanded={false} icon={null} style={{ minWidth: '220px' }}>
                                User name group
                              </MenuToggle>
                            )}
                          >
                            <DropdownList>
                              <DropdownItem>User name group</DropdownItem>
                              <DropdownItem>Organization name</DropdownItem>
                            </DropdownList>
                          </Dropdown>
                          <SearchInput aria-label={'Search'} placeholder={'Search'} value={''} onChange={() => {}} onClear={() => {}} />
                        </ToolbarItem>
                      </ToolbarContent>
                    </Toolbar>
                  </PageSection>
                  <PageSection style={{ paddingTop: 0 }}>
                    <div style={{ overflowX: 'auto' }}>
                    <Table aria-label="Parent role assignment groups table" style={{ minWidth: 1000 }}>
                      <Thead>
                        <Tr>
                          <Th aria-label="Row select" />
                          <Th width={35}>User group name</Th>
                          <Th width={25}>Description</Th>
                          <Th width={10}>Users</Th>
                          <Th width={10}>Roles</Th>
                          <Th width={20}>Last modified</Th>
                          <Th aria-label="Row actions" />
                        </Tr>
                      </Thead>
                      <Tbody>
                        {parentGrantedRows.map((row, idx) => (
                          <Tr key={`${row.groupName}-${idx}`}>
                            <Td>
                              <Checkbox
                                id={`select-parent-group-${idx}`}
                                aria-label={`Select ${row.groupName}`}
                                isChecked={parentSelectedRowIds.has(idx)}
                                onChange={(_e, checked) => onToggleParentRow(idx, !!checked)}
                              />
                            </Td>
                            <Td dataLabel="User group name" style={{ paddingRight: '32px' }}>
                              <Button variant="link" isInline onClick={() => openDetails(row)}>{row.groupName}</Button>
                            </Td>
                            <Td dataLabel="Description" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '520px' }}>
                              {row.description}
                            </Td>
                            <Td dataLabel="Users">{row.users}</Td>
                            <Td dataLabel="Roles">{row.roles}</Td>
                            <Td dataLabel="Last modified">{row.lastModified}</Td>
                            <Td isActionCell>
                              <Dropdown isOpen={false} onOpenChange={() => {}}
                                toggle={(toggleRef) => (
                                  <MenuToggle ref={toggleRef} aria-label={`Row actions for ${row.groupName}`} variant="plain">
                                    <EllipsisVIcon />
                                  </MenuToggle>
                                )}
                                popperProps={{ position: 'right' }}
                              >
                                <DropdownList>
                                  <DropdownItem>View</DropdownItem>
                                  <DropdownItem>Edit</DropdownItem>
                                  <DropdownItem>Remove</DropdownItem>
                                </DropdownList>
                              </Dropdown>
                            </Td>
                          </Tr>
                        ))}
                      </Tbody>
                    </Table>
                    </div>
                  </PageSection>
                </Tab>
              </Tabs>
            </PageSection>
          </Tab>
          <Tab eventKey={1} title={<TabTitleText>Assets</TabTitleText>}>
            <PageSection style={{ paddingTop: 8 }}>
              <Content>
                <p style={{ marginTop: 0, color: '#6a6e73' }}>Navigate to a service to manage your assets.</p>
              </Content>
              <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                <Card style={{ width: 320, flex: '0 0 320px' }}>
                  <CardBody>
                    <div>
                      <Title headingLevel="h3" size="md" style={{ marginBottom: 6 }}>Red Hat Insights</Title>
                      <div style={{ color: '#6a6e73', marginBottom: 8 }}>Manage your RHEL systems</div>
                      <Button
                        variant="link"
                        isInline
                        icon={<ExternalLinkAltIcon />}
                        iconPosition="end"
                        component="a"
                        href="https://console.redhat.com/insights"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Take me to Red Hat Insights
                      </Button>
                    </div>
                  </CardBody>
                </Card>
                <Card style={{ width: 320, flex: '0 0 320px' }}>
                  <CardBody>
                    <div>
                      <Title headingLevel="h3" size="md" style={{ marginBottom: 6 }}>Red Hat OpenShift</Title>
                      <div style={{ color: '#6a6e73', marginBottom: 8 }}>Manage your OpenShift clusters</div>
                      <Button
                        variant="link"
                        isInline
                        icon={<ExternalLinkAltIcon />}
                        iconPosition="end"
                        component="a"
                        href="https://console.redhat.com/openshift"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Take me to Red Hat OpenShift
                      </Button>
                    </div>
                  </CardBody>
                </Card>
              </div>
            </PageSection>
          </Tab>
        </Tabs>
      </PageSection>
    </>
  );
};

export { Workspaces };
