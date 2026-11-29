import type {Metadata} from 'next';
import '../plataforma.css';
import '../plataforma-refinement.css';
import '../plataforma-pro.css';

export const metadata:Metadata={title:{default:'Plataforma — PRISMA',template:'%s — PRISMA'},robots:{index:false,follow:false}};
export default function LayoutPlataforma({children}:{children:React.ReactNode}){return children;}
