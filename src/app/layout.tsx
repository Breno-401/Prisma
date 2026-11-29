import type { Metadata } from 'next';
import '@fontsource-variable/manrope';
import './globals.css';
import { LocaleProvider } from '@/components/locale-provider';

const title = 'PRISMA | Inteligência tributária e precificação para o varejo';

export const metadata: Metadata = {
  title,
  description: 'Da nota fiscal à decisão de preço. Inteligência tributária, financeira e comercial para micro e pequenos varejistas brasileiros. Conheça as demonstrações e os planos propostos.',
  applicationName: 'PRISMA',
  robots: { index: false, follow: false },
  openGraph: {
    title,
    description: 'Transforme notas fiscais em inteligência de precificação. Entenda custos, compare fornecedores e explore cenários ilustrativos da transição tributária.',
    locale: 'pt_BR',
    type: 'website',
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const themeScript = `(function(){var theme;try{theme=localStorage.getItem('prisma-theme')}catch(e){}if(theme!=='light'&&theme!=='dark'){theme=['/','/privacidade','/privacidade/','/cookies','/cookies/','/termos','/termos/'].includes(window.location.pathname)?'light':window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.dataset.theme=theme})()`;
  return <html lang="pt-BR" data-scroll-behavior="smooth" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: themeScript }}/></head><body><LocaleProvider>{children}</LocaleProvider></body></html>;
}
