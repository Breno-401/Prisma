import type { Metadata } from 'next';
import { InstitutionalPage } from '@/components/institutional-page';
export const metadata: Metadata = { title:'PRISMA | Política de Privacidade', description:'Política de Privacidade da landing pública Prisma. Versão preliminar sujeita à revisão jurídica.', openGraph:{title:'PRISMA | Política de Privacidade',description:'Transparência e condições da demonstração pública da Prisma.'} };
export default function Page(){return <InstitutionalPage document="privacidade"/>;}
