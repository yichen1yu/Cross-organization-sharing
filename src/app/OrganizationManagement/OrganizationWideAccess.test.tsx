import * as React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import '@testing-library/jest-dom';
import { OrganizationWideAccess } from './OrganizationWideAccess';

beforeEach(() => sessionStorage.clear());

test('filters the organization-wide access table by group name', () => {
  render(<OrganizationWideAccess />);
  const table = screen.getByRole('grid', { name: 'Organization-wide access' });
  expect(within(table).getByText('Default access')).toBeVisible();
  expect(within(table).getByText('Default admin access')).toBeVisible();

  fireEvent.change(screen.getByRole('textbox', { name: 'Filter by user group' }), { target: { value: 'admin' } });
  expect(within(table).queryByText('Default access')).not.toBeInTheDocument();
  expect(within(table).getByText('Default admin access')).toBeVisible();
});

test('grants a selected role to a group and preserves it after reopening the page', async () => {
  const view = render(<OrganizationWideAccess />);
  fireEvent.click(screen.getByRole('button', { name: 'Grant access' }));
  const wizard = screen.getByRole('dialog', { name: 'Grant organization-wide access wizard' });
  fireEvent.click(within(wizard).getByRole('checkbox', { name: 'Compliance Admins' }));
  fireEvent.click(within(wizard).getByRole('button', { name: 'Next' }));
  fireEvent.click(await within(wizard).findByRole('checkbox', { name: 'Compliance viewer' }));
  fireEvent.click(within(wizard).getByRole('button', { name: 'Next' }));
  expect(await within(wizard).findByText('Compliance Admins')).toBeVisible();
  fireEvent.click(within(wizard).getByRole('button', { name: 'Submit' }));
  expect(screen.getByRole('row', { name: /Compliance Admins/ })).toHaveTextContent('Just now');

  view.unmount();
  render(<OrganizationWideAccess />);
  expect(screen.getByRole('row', { name: /Compliance Admins/ })).toHaveTextContent('Just now');
});
