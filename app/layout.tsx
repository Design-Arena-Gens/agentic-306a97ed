import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AI Design Agent',
  description: 'Create social media designs, logos, brand kits, and videos with a chat agent',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr">
      <body>{children}</body>
    </html>
  );
}
