import {ProvedorDemo} from '@/components/plataforma/demo';
import {AppShell} from '@/components/plataforma/app-shell';

export default function LayoutPainel({children}:{children:React.ReactNode}){
 return <ProvedorDemo><AppShell>{children}</AppShell></ProvedorDemo>;
}
