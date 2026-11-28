import type { Metadata } from 'next';
import '@fontsource-variable/manrope';
import './globals.css';

export const metadata: Metadata = {
  title: 'PRISMA — Inteligência de precificação para o varejo de moda',
  description: 'Da chegada da coleção à última peça vendida. Inteligência de precificação para pequenos varejistas independentes de vestuário e acessórios da Grande Vitória, público em validação.',
  applicationName: 'PRISMA',
  robots: { index: false, follow: false },
  openGraph: {
    title: 'PRISMA — Enxergue além do preço.',
    description: 'Planeje preços, descontos e liquidações para suas coleções. Plataforma proposta para decisões comerciais no varejo de moda.',
    locale: 'pt_BR',
    type: 'website',
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const themeScript = `(function(){var theme;try{theme=localStorage.getItem('prisma-theme')}catch(e){}if(theme!=='light'&&theme!=='dark'){theme=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.dataset.theme=theme})()`;
  return <html lang="pt-BR" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: themeScript }}/></head><body>{children}</body></html>;
}
