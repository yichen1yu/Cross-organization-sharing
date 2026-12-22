import * as React from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AccessRequestProvider, useSubmitAccessRequest } from '@app/Workspaces/AccessRequestNotifications';
import { MyRequests } from './MyRequests';

const RequestPage = () => {
  const submit = useSubmitAccessRequest();
  return <><button onClick={() => submit({
    organization: 'Acme Corp', location: 'outside', roles: ['Inventory viewer'], groups: [], details: '',
    duration: { permanent: true, startDate: '', endDate: '' },
  })}>Submit a request</button><MyRequests /></>;
};

const ResubmitDestination = () => {
  const location = useLocation();
  return <div>Resubmitting to {location.state?.resubmitAccessRequest?.organization}</div>;
};

beforeEach(() => { jest.useFakeTimers(); localStorage.clear(); });
afterEach(() => { localStorage.clear(); jest.useRealTimers(); });

test('shows submitted requests and removes undone requests from tracking', () => {
  render(<MemoryRouter><AccessRequestProvider><RequestPage /></AccessRequestProvider></MemoryRouter>);
  fireEvent.click(screen.getByRole('button', { name: 'Submit a request' }));
  expect(within(screen.getByRole('grid', { name: 'My access requests' })).getByText('Sending')).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Undo the request' }));
  expect(screen.queryByText('Inventory viewer')).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Submit a request' }));
  act(() => { jest.advanceTimersByTime(10_000); });
  const submittedRow = screen.getByRole('row', { name: /Acme Corp Inventory viewer/ });
  expect(within(submittedRow).getByText('Pending')).toBeVisible();
});

test('expired requests open the resubmission flow with the organization prefilled', () => {
  render(<MemoryRouter initialEntries={['/my-user-access']}><AccessRequestProvider><Routes>
    <Route path="/my-user-access" element={<MyRequests />} />
    <Route path="/workspaces" element={<ResubmitDestination />} />
  </Routes></AccessRequestProvider></MemoryRouter>);
  fireEvent.click(screen.getByRole('button', { name: 'Resubmit' }));
  expect(screen.getByText('Resubmitting to Pinnacle Corp')).toBeVisible();
});

test('sorts, filters and paginates the requests table', () => {
  render(<MemoryRouter><AccessRequestProvider><RequestPage /></AccessRequestProvider></MemoryRouter>);
  const table = screen.getByRole('grid', { name: 'My access requests' });
  expect(within(table).getAllByRole('row')[1]).toHaveTextContent('Acme Corp');
  fireEvent.click(within(table).getByRole('button', { name: 'Organization' }));
  expect(within(table).getAllByRole('row')[1]).toHaveTextContent('Soylent');

  fireEvent.change(screen.getByRole('textbox', { name: 'Filter requests' }), { target: { value: 'Cloud Architects' } });
  expect(within(table).getAllByRole('row')).toHaveLength(2);
  expect(within(table).getByText('Soylent')).toBeVisible();
  fireEvent.change(screen.getByRole('textbox', { name: 'Filter requests' }), { target: { value: '' } });

  for (let i = 0; i < 5; i++) fireEvent.click(screen.getByRole('button', { name: 'Submit a request' }));
  expect(within(table).getAllByRole('row')).toHaveLength(11);
  fireEvent.click(screen.getAllByRole('button', { name: 'Go to next page' })[0]);
  expect(within(table).getAllByRole('row')).toHaveLength(3);
});
