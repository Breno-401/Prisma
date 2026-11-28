# PRISMA — Varejo de moda

Inteligência para decisões de preço, da chegada da coleção à última peça vendida. Público proposto: pequenos varejistas independentes de vestuário e acessórios da Grande Vitória, ainda em validação. Sem alegações de validação comercial concluída.

## Executar

Node.js 24+ e npm. Sem variáveis de ambiente.

```powershell
npm ci
npm run dev
```

Prévia em http://127.0.0.1:3000.

```powershell
npm run lint
npm run typecheck
npm test
npm run build
```

Build estático em `out/`. Sem backend, banco, autenticação ou integrações fiscais ativas. Não é ERP, marketplace nem sistema completo de estoque.

## Demonstrações

- Promoção: blusa de R$ 120, compra por R$ 60, taxas de 8%, desconto de 30% → R$ 84. Sobras por peça de R$ 50,40 e R$ 17,28. São 292 peças para alcançar a contribuição original de 100 vendas, ou 192 adicionais. Slider de 0 a 100%, controles editáveis, restauração, perda e sobra zero tratados. Contribuição não é lucro líquido e não prevê demanda.
- Capital comprometido: 50 peças a R$ 60 → R$ 3.000. Quantidade e custo editáveis. Capital em mercadorias não é perda realizada.
- Fornecedores: regras fiscais anteriores preservadas; Simples tradicional sem dedução e cenário regular condicionado à hipótese de elegibilidade legal. Sem alíquotas inventadas.
- Ciclo da coleção: chegada, comercialização, mudanças de estação/tendências, possível redução do interesse e liquidação, sem curvas ou prazos universais inventados.

Navbar, temas, marca, tipografia, partículas e composições da biblioteca preservados. ProcessSequence reutilizado no ciclo e na jornada. Assets existentes da web; fontes em `docs/assets-moda.md`. Nenhuma imagem gerada integrada nesta rodada.

Uso do Codex documentado em `CODEX_ASSISTANCE.md`. Commits novos usam a identidade confirmada de Breno-401. Sem reescrita do histórico e sem push automático. Documentos anteriores são registros históricos; este README descreve o posicionamento vigente.
