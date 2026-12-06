import type { Metadata } from 'next';
import '@fontsource/newsreader/400.css';
import '@fontsource/newsreader/500.css';
import '@fontsource/newsreader/600.css';
import '@fontsource/newsreader/400-italic.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
import './globals.css';
import { PageShell } from '@/components/layout/PageShell';

export const metadata: Metadata = {
  title: 'DiscreteLab — Interactive Visualizer for Advanced Combinatorial Techniques',
  description:
    'Explore advanced combinatorics through interactive simulations, mathematical proofs, visual experiments, and step-by-step problem solving.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body>
        <PageShell>{children}</PageShell>
      </body>
    </html>
  );
}
