import type { Metadata } from 'next';
import '@fontsource-variable/manrope';
import './globals.css';
import './art-direction.css';

export const metadata: Metadata = {
  title: 'PRISMA — Inteligência de precificação para lojas de suplementos',
  description: 'Precifique seus suplementos com inteligência. Proteja sua margem antes de competir no preço. Para lojas independentes de suplementos da Grande Vitória.',
  applicationName: 'PRISMA',
  robots: { index: false, follow: false },
  openGraph: {
    title: 'PRISMA — Precifique seus suplementos com inteligência.',
    description: 'A Prisma ajuda varejistas de suplementação a calcular preços sustentáveis, comparar o mercado e tomar decisões comerciais mais inteligentes.',
    locale: 'pt_BR',
    type: 'website',
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const themeScript = `(function(){var theme;try{theme=localStorage.getItem('prisma-theme')}catch(e){}if(theme!=='light'&&theme!=='dark'){theme=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.dataset.theme=theme})()`;
  return <html lang="pt-BR" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: themeScript }}/></head><body>{children}</body></html>;
}
