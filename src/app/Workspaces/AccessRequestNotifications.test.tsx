import * as React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { AccessRequestProvider, useSubmitAccessRequest } from './AccessRequestNotifications';

const SubmitRequest = () => {
  const submit = useSubmitAccessRequest();
  return <button onClick={() => submit({
    organization: 'Acme Corp',
    location: 'outside',
    roles: ['Inventory viewer'],
    groups: [],
    details: 'Access for inventory review',
    duration: { permanent: true, startDate: '', endDate: '' },
  })}>Submit request</button>;
};

beforeEach(() => {
  jest.useFakeTimers();
  jest.setSystemTime(new Date('2026-12-18T12:00:00Z'));
  localStorage.clear();
});

afterEach(() => {
  localStorage.clear();
  jest.useRealTimers();
});

test('saves the request, preserves the undo window after refresh, and sends after ten seconds', () => {
  const first = render(<AccessRequestProvider><SubmitRequest /></AccessRequestProvider>);
  fireEvent.click(screen.getByRole('button', { name: 'Submit request' }));
  expect(screen.getByText('Sending access request to Acme Corp…')).toBeVisible();
  const [saved] = JSON.parse(localStorage.getItem('workspace-access-requests') || '[]');
  expect(saved).toMatchObject({ status: 'sending', details: 'Access for inventory review', roles: ['Inventory viewer'] });
  expect(saved.expiresAt - saved.acceptedAt).toBe(30 * 24 * 60 * 60 * 1000);

  act(() => { jest.advanceTimersByTime(5000); });
  first.unmount();
  render(<AccessRequestProvider><SubmitRequest /></AccessRequestProvider>);
  expect(screen.getByRole('button', { name: 'Undo the request' })).toBeVisible();
  act(() => { jest.advanceTimersByTime(4999); });
  expect(screen.getByRole('button', { name: 'Undo the request' })).toBeVisible();
  act(() => { jest.advanceTimersByTime(1); });
  expect(screen.getByText('Access request sent to Acme Corp.')).toBeVisible();
  expect(JSON.parse(localStorage.getItem('workspace-access-requests') || '[]')[0].status).toBe('sent');
});

test('undo cancels the pending request before it is sent', () => {
  render(<AccessRequestProvider><SubmitRequest /></AccessRequestProvider>);
  fireEvent.click(screen.getByRole('button', { name: 'Submit request' }));
  fireEvent.click(screen.getByRole('button', { name: 'Undo the request' }));
  expect(screen.getByText('Access request undone.')).toBeVisible();
  act(() => { jest.advanceTimersByTime(10_000); });
  expect(JSON.parse(localStorage.getItem('workspace-access-requests') || '[]')[0].status).toBe('undone');
  expect(screen.queryByText('Access request sent to Acme Corp.')).not.toBeInTheDocument();
});

test('a late undo reports that the request was already sent', () => {
  render(<AccessRequestProvider><SubmitRequest /></AccessRequestProvider>);
  fireEvent.click(screen.getByRole('button', { name: 'Submit request' }));
  jest.setSystemTime(new Date('2026-12-18T12:00:10Z'));
  fireEvent.click(screen.getByRole('button', { name: 'Undo the request' }));
  expect(screen.getByText('The access request was already sent.')).toBeVisible();
  expect(JSON.parse(localStorage.getItem('workspace-access-requests') || '[]')[0].status).toBe('sent');
});
