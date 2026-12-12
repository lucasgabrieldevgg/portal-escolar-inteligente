# Portal Escolar Inteligente

Plataforma escolar com assistente de IA, sistema de XP/moedas, loja de skins, badges, biblioteca validada por IA, ranking semanal e programa de caça a bugs. Status: MVP de demonstração, com dados fictícios.
Marca no site: **Escola Viva** (livro aberto + estrela âmbar sobre esmeralda sólido, `public/logo.svg` + `src/components/portal/Logo.tsx`); "Portal Escolar Inteligente" é o subtítulo descritivo. UI em português de propósito — público escolar brasileiro. Roxo só como raridade "épica"/skin de produto, nunca como cor de UI.
Stack: Next.js + TypeScript, Tailwind CSS + shadcn/ui e Prisma.
Rodar: `bun install && bun run dev`. Verificar: `bunx prisma generate && bun run lint && bun run build`.

# Regras de design
- Nada de gradiente roxo/azul genérico; use cores sólidas com contraste de verdade.
- Nada de fonte padrão sem graça; escolha uma fonte com personalidade pros títulos.
- Nada de hero centralizado com título genérico; layout assimétrico, texto à esquerda.
- Nada de emoji como ícone; use formas, linhas ou SVG simples.
- Nada de cards todos iguais em fileira; varie tamanhos e espaçamentos.
