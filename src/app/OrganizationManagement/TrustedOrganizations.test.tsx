import * as React from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import '@testing-library/jest-dom';
import App from '@app/index';

test('a sent reminder is unavailable for 24 hours without blocking other requests', () => {
  jest.useFakeTimers();
  jest.setSystemTime(new Date('2026-12-18T12:00:00Z'));
  localStorage.clear();
  window.history.pushState({}, '', '/organization/trusted-organizations?tab=pending-requests');

  const { unmount } = render(<App />);
  fireEvent.click(screen.getByRole('tab', { name: 'Sent' }));
  fireEvent.click(screen.getByRole('button', { name: 'Actions for Vandelay Industries' }));
  fireEvent.click(screen.getByRole('menuitem', { name: 'Send reminder' }));
  fireEvent.click(screen.getByRole('button', { name: 'Actions for Vandelay Industries' }));
  expect(screen.getByRole('menuitem', { name: 'Send reminder' })).toHaveAttribute('aria-disabled', 'true');
  fireEvent.click(screen.getByRole('button', { name: 'Actions for Vandelay Industries' }));
  fireEvent.click(screen.getByRole('button', { name: 'Actions for Wayne Enterprises' }));
  expect(screen.getByRole('menuitem', { name: 'Send reminder' })).not.toHaveAttribute('aria-disabled', 'true');
  fireEvent.click(screen.getByRole('button', { name: 'Actions for Wayne Enterprises' }));
  fireEvent.click(screen.getByRole('button', { name: 'Actions for Vandelay Industries' }));

  act(() => { jest.advanceTimersByTime(24 * 60 * 60 * 1000 - 1); });
  expect(screen.getByRole('menuitem', { name: 'Send reminder' })).toHaveAttribute('aria-disabled', 'true');
  act(() => { jest.advanceTimersByTime(1); });
  expect(screen.getByRole('menuitem', { name: 'Send reminder' })).not.toHaveAttribute('aria-disabled', 'true');

  unmount();
  localStorage.clear();
  jest.useRealTimers();
});

test('a sent request remains pending unless cancellation is confirmed', () => {
  localStorage.clear();
  window.history.pushState({}, '', '/organization/trusted-organizations?tab=pending-requests');
  const { unmount } = render(<App />);
  fireEvent.click(screen.getByRole('tab', { name: 'Sent' }));

  fireEvent.click(screen.getByRole('button', { name: 'Actions for Vandelay Industries' }));
  fireEvent.click(screen.getByRole('menuitem', { name: 'Cancel request' }));
  expect(screen.getByText('Cancel the trusted organization request to Vandelay Industries?')).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Keep request' }));
  expect(screen.getByRole('row', { name: /Vandelay Industries/ })).toBeVisible();

  fireEvent.click(screen.getByRole('button', { name: 'Actions for Vandelay Industries' }));
  fireEvent.click(screen.getByRole('menuitem', { name: 'Cancel request' }));
  fireEvent.click(screen.getByRole('button', { name: 'Cancel request' }));
  expect(screen.queryByRole('row', { name: /Vandelay Industries/ })).not.toBeInTheDocument();
  expect(screen.getByText(/The outgoing request to Vandelay Industries has been cancelled/)).toBeVisible();

  unmount();
  localStorage.clear();
});

test('shows revoke impact separately for each workspace owner and retains the confirmation guard', () => {
  window.history.pushState({}, '', '/organization/trusted-organizations');
  const { unmount } = render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Row actions for Initech' }));
  fireEvent.click(screen.getByRole('menuitem', { name: 'Revoke connection' }));
  const dialog = screen.getByRole('dialog', { name: 'Revoke trust confirmation' });

  fireEvent.click(within(dialog).getByRole('button', { name: /Your workspaces accessible by Initech's groups/ }));
  fireEvent.click(within(dialog).getByRole('button', { name: /Initech workspaces accessible by your groups/ }));
  const ours = within(dialog).getByRole('list', { name: "Your workspaces accessible by Initech's groups" });
  const theirs = within(dialog).getByRole('list', { name: 'Initech workspaces accessible by your groups' });
  expect(within(ours).getByText('Sandbox')).toBeVisible();
  expect(within(theirs).getByText('QA Environment')).toBeVisible();
  expect(within(dialog).queryByText('Affected users')).not.toBeInTheDocument();
  expect(within(dialog).queryByText('Role bindings removed')).not.toBeInTheDocument();
  expect(within(dialog).getByRole('button', { name: 'Revoke connection' })).toBeDisabled();
  fireEvent.change(within(dialog).getByRole('textbox', { name: 'Type Initech to confirm' }), { target: { value: 'Initech' } });
  expect(within(dialog).getByRole('button', { name: 'Revoke connection' })).toBeEnabled();
  fireEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }));
  expect(screen.getByRole('row', { name: /Initech 300123 Connected/ })).toBeVisible();
  unmount();
});

test('shows an empty impact when the partner has not shared any groups', () => {
  window.history.pushState({}, '', '/organization/trusted-organizations');
  const { unmount } = render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Row actions for Massive Dynamic' }));
  fireEvent.click(screen.getByRole('menuitem', { name: 'Revoke connection' }));
  const dialog = screen.getByRole('dialog', { name: 'Revoke trust confirmation' });
  fireEvent.click(within(dialog).getByRole('button', { name: /Your workspaces accessible by Massive Dynamic's groups/ }));
  const impact = within(dialog).getByRole('region', { name: /Your workspaces accessible by Massive Dynamic's groups/ });
  expect(within(impact).getByText('No workspace access is affected in this direction.')).toBeVisible();
  unmount();
});
