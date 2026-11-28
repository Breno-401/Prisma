import type { Metadata } from 'next';
import '@fontsource-variable/manrope';
import './globals.css';

export const metadata: Metadata = {
  title: 'PRISMA — Inteligência de precificação para lojas de suplementos',
  description: 'Suplementos competitivos. Margens inteligentes. Inteligência de precificação para lojas independentes de suplementos da Grande Vitória.',
  applicationName: 'PRISMA',
  robots: { index: false, follow: false },
  openGraph: {
    title: 'PRISMA — Suplementos competitivos. Margens inteligentes.',
    description: 'Descubra quanto cobrar pelos seus suplementos, compreenda os preços do mercado e tome decisões comerciais que protegem sua rentabilidade.',
    locale: 'pt_BR',
    type: 'website',
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const themeScript = `(function(){var theme;try{theme=localStorage.getItem('prisma-theme')}catch(e){}if(theme!=='light'&&theme!=='dark'){theme=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.dataset.theme=theme})()`;
  return <html lang="pt-BR" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: themeScript }}/></head><body>{children}</body></html>;
}
