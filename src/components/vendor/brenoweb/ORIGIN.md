# Origem

Fonte: Breno-401/breno-web, commit `d112693cb595ed205339a65a1236790b29406095`.

`connectaParticleModel.ts` foi copiado sem alterações. Git blob verificado: `45fe6b8b8a5e28811a1ac82234f45b4793c4a92f`. CSS e sharedPointerPosition também preservados.

`ConnectaParticleField.tsx` deriva diretamente de ConnectaParticleLab.tsx. Adaptações: remoção do hook de tradução externo; prop Prisma para máscara colorida, enquadramento local e marca no mobile; cores por ponto/tema; toque com cancelamento. Física, formação, yaw, projeção, densidade e scheduler são os originais. A máscara mantém 1.050 pontos, inclui arestas internas e preenchimento das faces. Nenhuma legenda permanente ou botão de pausa é apresentado. Reduced motion, visibilidade e buffers inativos de 1×1 continuam respeitados.
