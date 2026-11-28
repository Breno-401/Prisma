import type { Metadata } from 'next';
import { InstitutionalPage } from '@/components/institutional-page';
export const metadata: Metadata = { title:'PRISMA | Política de Cookies', description:'Política de Cookies da landing pública Prisma. Versão preliminar sujeita à revisão jurídica.', openGraph:{title:'PRISMA | Política de Cookies',description:'Transparência e condições da demonstração pública da Prisma.'} };
export default function Page(){return <InstitutionalPage document="cookies"/>;}
