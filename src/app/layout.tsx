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
  return <html lang="pt-BR"><body>{children}</body></html>;
}
