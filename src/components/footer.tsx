import { Brand } from './brand';
import { FooterComposition } from './vendor/composition/footer/FooterComposition';

export function Footer() {
  return <div className="footer-surface"><FooterComposition
    className="prisma-footer container"
    pattern="split-footer"
    brand={<a href="#inicio" aria-label="Prisma — voltar ao início"><Brand signature/></a>}
    statement={<div><p>Inteligência econômica para as decisões da sua loja.</p><p className="footer-location">Vestuário e acessórios independentes · Grande Vitória</p></div>}
    groups={[
      {title:'Explore a Prisma',links:[{label:'Demonstração',href:'#demonstracao'},{label:'Inteligência tributária',href:'#reforma'},{label:'Fornecedores',href:'#fornecedores'}]},
      {title:'Conheça a proposta',links:[{label:'Especialização',href:'#para-sua-loja'},{label:'Como funciona',href:'#como-funciona'},{label:'Diferencial',href:'#prisma'}]},
    ]}
    legal={<div className="footer-bottom"><span>© 2026 PRISMA · Enxergue além do preço.</span><span>Desenvolvida durante o Hackathon do Varejo 2026.<br/>Projeto independente em desenvolvimento.</span></div>}
  /></div>;
}
