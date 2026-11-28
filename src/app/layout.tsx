import type { Metadata } from 'next';
import '@fontsource-variable/manrope';
import './globals.css';
import { LocaleProvider } from '@/components/locale-provider';

export const metadata: Metadata = {
  title: 'PRISMA — Inteligência de precificação para o varejo de suplementos',
  description: 'Quanto dinheiro sua loja está deixando na mesa? Inteligência econômica para lojas independentes de suplementos da Grande Vitória. Simulações de preços, compras e oportunidades.',
  applicationName: 'PRISMA',
  robots: { index: false, follow: false },
  openGraph: {
    title: 'PRISMA — Enxergue além do preço.',
    description: 'Descubra oportunidades escondidas nos preços, produtos e fornecedores da sua loja de suplementos. Simulações ilustrativas, sem promessa de ganhos.',
    locale: 'pt_BR',
    type: 'website',
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const themeScript = `(function(){var theme;try{theme=localStorage.getItem('prisma-theme')}catch(e){}if(theme!=='light'&&theme!=='dark'){theme=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.dataset.theme=theme})()`;
  return <html lang="pt-BR" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: themeScript }}/></head><body><LocaleProvider>{children}</LocaleProvider></body></html>;
}
