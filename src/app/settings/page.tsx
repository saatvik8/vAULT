import type { Metadata } from 'next';
import { SettingsPage } from '@/client/views/Settings';

export const metadata: Metadata = { title: 'Account settings' };

export default function Page() {
  return <SettingsPage />;
}
