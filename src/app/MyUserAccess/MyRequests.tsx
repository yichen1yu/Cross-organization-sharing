import * as React from 'react';
import { Button, EmptyState, EmptyStateBody, Label, Pagination, SearchInput, Toolbar, ToolbarContent, ToolbarItem } from '@patternfly/react-core';
import { Table, Tbody, Td, Th, Thead, Tr, ThProps } from '@patternfly/react-table';
import { useNavigate } from 'react-router-dom';
import { useAccessRequests } from '@app/Workspaces/AccessRequestNotifications';

type RequestRow = {
  id: string;
  organization: string;
  location: 'within' | 'outside';
  roles: string[];
  groups: string[];
  status: 'sending' | 'pending' | 'approved' | 'denied' | 'expired' | 'waiting' | 'cancelled' | 'severed';
  reason?: string;
  details?: string;
};

const exampleRequests: RequestRow[] = [
  { id: 'example-pending', organization: 'Pinnacle Corp', location: 'within', roles: ['Inventory administrator'], groups: ['Workspace administrators'], status: 'pending' },
  { id: 'example-approved', organization: 'Pinnacle Corp', location: 'within', roles: ['Compliance viewer'], groups: ['Subscriptions viewer'], status: 'approved' },
  { id: 'example-waiting', organization: 'Acme Corp', location: 'outside', roles: ['Compliance viewer'], groups: [], status: 'waiting' },
  { id: 'example-denied', organization: 'Soylent', location: 'outside', roles: ['Inventory administrator'], groups: ['Cloud Architects'], status: 'denied', reason: 'Please request a viewer role for this work.' },
  { id: 'example-expired', organization: 'Pinnacle Corp', location: 'within', roles: ['Compliance viewer'], groups: [], status: 'expired' },
  { id: 'example-cancelled', organization: 'Initech', location: 'outside', roles: ['Inventory administrator'], groups: ['SRE Team'], status: 'cancelled' },
  { id: 'example-severed', organization: 'Dunder Mifflin', location: 'outside', roles: ['Compliance viewer'], groups: ['Support Engineers'], status: 'severed' },
];

const statusDetails: Record<RequestRow['status'], { label: string; color: 'blue' | 'green' | 'orange' | 'red' | 'grey' }> = {
  sending: { label: 'Sending', color: 'blue' },
  pending: { label: 'Pending', color: 'blue' },
  approved: { label: 'Approved', color: 'green' },
  denied: { label: 'Denied', color: 'red' },
  expired: { label: 'Expired', color: 'orange' },
  waiting: { label: 'Approved: waiting on your organization to share a group', color: 'orange' },
  cancelled: { label: 'Cancelled: trust revoked', color: 'grey' },
  severed: { label: 'Access severed: trust revoked', color: 'grey' },
};

export const MyRequests: React.FunctionComponent = () => {
  const requests = useAccessRequests();
  const navigate = useNavigate();
  const [filter, setFilter] = React.useState('');
  const [page, setPage] = React.useState(1);
  const [perPage, setPerPage] = React.useState(10);
  const [sortBy, setSortBy] = React.useState<{ index: number; direction: 'asc' | 'desc' }>({ index: 0, direction: 'asc' });
  const submitted: RequestRow[] = requests.filter((request) => request.status !== 'undone').map((request) => ({
    ...request,
    status: request.status === 'sending' ? 'sending' : Date.now() >= request.expiresAt ? 'expired' : 'pending',
  }));
  const query = filter.trim().toLowerCase();
  const allRequests = [...submitted.slice().reverse(), ...exampleRequests];
  const rows = allRequests.filter((request) =>
    [request.organization, ...request.roles, ...request.groups, statusDetails[request.status].label, request.reason || '']
      .some((value) => value.toLowerCase().includes(query))
  ).sort((a, b) => {
    const values = (request: RequestRow) => [request.organization, request.roles.join(', '), request.groups.join(', '), statusDetails[request.status].label];
    return values(a)[sortBy.index].localeCompare(values(b)[sortBy.index]) * (sortBy.direction === 'asc' ? 1 : -1);
  });
  const currentPage = Math.min(page, Math.max(1, Math.ceil(rows.length / perPage)));
  const paginatedRows = rows.slice((currentPage - 1) * perPage, currentPage * perPage);
  const getSort = (columnIndex: number): ThProps['sort'] => ({
    sortBy,
    onSort: (_event, index, direction) => { setSortBy({ index, direction }); setPage(1); },
    columnIndex,
  });
  const onPerPageSelect = (_event: React.MouseEvent | React.KeyboardEvent | MouseEvent, value: number) => {
    setPerPage(value);
    setPage(1);
  };

  return (
    <div style={{ padding: '24px 0' }}>
      <Toolbar inset={{ default: 'insetNone' }}>
        <ToolbarContent>
          <ToolbarItem>
            <SearchInput
              aria-label="Filter requests"
              placeholder="Filter"
              value={filter}
              onChange={(_event, value) => { setFilter(value); setPage(1); }}
              onClear={() => { setFilter(''); setPage(1); }}
            />
          </ToolbarItem>
          <ToolbarItem variant="pagination" align={{ default: 'alignEnd' }}>
            <Pagination
              widgetId="my-requests-top-pagination"
              itemCount={rows.length}
              page={currentPage}
              perPage={perPage}
              onSetPage={(_event, value) => setPage(value)}
              onPerPageSelect={onPerPageSelect}
              isCompact
            />
          </ToolbarItem>
        </ToolbarContent>
      </Toolbar>
      <Table aria-label="My access requests">
        <Thead><Tr><Th sort={getSort(0)} width={20}>Organization</Th><Th sort={getSort(1)} width={20}>Role(s)</Th><Th sort={getSort(2)} width={20}>Group</Th><Th sort={getSort(3)} width={30}>Status</Th><Th aria-label="Actions" /></Tr></Thead>
        <Tbody>
          {paginatedRows.map((request) => (
            <Tr key={request.id}>
              <Td dataLabel="Organization">{request.organization}</Td>
              <Td dataLabel="Role(s)">{request.roles.join(', ')}</Td>
              <Td dataLabel="Group">{request.groups.length ? request.groups.join(', ') : '—'}</Td>
              <Td dataLabel="Status">
                <Label color={statusDetails[request.status].color}>{statusDetails[request.status].label}</Label>
                {request.reason && <div style={{ marginTop: 8 }}>Reason: {request.reason}</div>}
              </Td>
              <Td isActionCell>
                {request.status === 'expired' && (
                  <Button variant="link" isInline onClick={() => navigate('/workspaces', {
                    state: { resubmitAccessRequest: request },
                  })}>Resubmit</Button>
                )}
              </Td>
            </Tr>
          ))}
          {rows.length === 0 && (
            <Tr><Td colSpan={5}>
              <EmptyState headingLevel="h3" titleText="No results found" isFullHeight>
                <EmptyStateBody>No requests match your filter. Try a different search.</EmptyStateBody>
              </EmptyState>
            </Td></Tr>
          )}
        </Tbody>
      </Table>
      <Pagination
        widgetId="my-requests-bottom-pagination"
        itemCount={rows.length}
        page={currentPage}
        perPage={perPage}
        onSetPage={(_event, value) => setPage(value)}
        onPerPageSelect={onPerPageSelect}
        variant="bottom"
        style={{ marginTop: 24 }}
      />
    </div>
  );
};
