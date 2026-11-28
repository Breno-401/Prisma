import type { Metadata } from 'next';
import { InstitutionalPage } from '@/components/institutional-page';
export const metadata: Metadata = { title:'PRISMA | Termos de Uso', description:'Termos de Uso da landing pública Prisma. Versão preliminar sujeita à revisão jurídica.', openGraph:{title:'PRISMA | Termos de Uso',description:'Transparência e condições da demonstração pública da Prisma.'} };
export default function Page(){return <InstitutionalPage document="termos"/>;}
