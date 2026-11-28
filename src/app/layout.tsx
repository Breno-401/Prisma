import type { Metadata } from 'next';
import '@fontsource-variable/manrope';
import './globals.css';

export const metadata: Metadata = {
  title: 'PRISMA — Inteligência de precificação',
  description: 'Seu trabalho tem valor. Descubra como a Prisma conecta custos, mercado e estratégia para transformar a precificação dos seus serviços.',
  applicationName: 'PRISMA',
  robots: { index: false, follow: false },
  openGraph: {
    title: 'PRISMA — Seu trabalho tem valor.',
    description: 'Enxergue além do preço. Inteligência de precificação para profissionais autônomos.',
    locale: 'pt_BR',
    type: 'website',
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const themeScript = `(function(){var theme;try{theme=localStorage.getItem('prisma-theme')}catch(e){}if(theme!=='light'&&theme!=='dark'){theme=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.dataset.theme=theme})()`;
  return <html lang="pt-BR" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: themeScript }}/></head><body>{children}</body></html>;
}
