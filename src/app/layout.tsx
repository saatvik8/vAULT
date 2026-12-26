import type { Metadata, Viewport } from 'next';
import { GeistMono } from 'geist/font/mono';
import { GeistPixelSquare } from 'geist/font/pixel';
import { GeistSans } from 'geist/font/sans';
import type { ReactNode } from 'react';
import './globals.css';
import { AppShell } from '@/client/components/AppShell';

export const metadata: Metadata = {
  title: { default: 'Today · vAult', template: '%s · vAult' },
  description: 'vAult: AI news, tools and papers in one place.',
};

export const viewport: Viewport = { themeColor: '#0c0c0c' };

// Runs before first paint, so neither the wrong theme nor the guest homepage flashes by.
const firstScript = `try{var d=document.documentElement.dataset,t=localStorage.getItem('vault:theme');if(t==='light'||t==='dark')d.theme=t;if(localStorage.getItem('vault:account'))d.account=''}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable} ${GeistPixelSquare.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: firstScript }} />
      </head>
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
