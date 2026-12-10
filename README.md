![PawPlan — Saúde, despensa e gastos pet](./docs/readme-cover.png)

# PawPlan

Aplicativo mobile **local-first** em **React Native (Expo) + TypeScript** para organizar cuidados de saúde (incluindo procedimentos cobertos por plano de saúde), ciclos de despensa e estimativa mensal de gastos de múltiplos pets (cães, gatos e outras espécies).

> 📄 **[Ler o Estudo de Caso Completo (PDF)](./docs/PawPlan-CaseStudy-Portfolio.pdf)** · 🎬 **[Ver Vídeo de Demonstração (60 fps)](./docs/PawPlan-Demo-LinkedIn.mp4)**

## Decisões de Arquitetura

O projeto foi estruturado em camadas desacopladas para facilitar manutenção, testes unitários e evolução:

- `src/domain/` — **Regras de negócio puras (sem dependência de React)**:
  - `types.ts`: modelos de domínio e schemas **Zod** para validação de entrada e persistência.
  - `calculations.ts`: cálculo determinístico de ciclos em dias (sem controle artificial em gramas), priorização de alertas, estimativa mensal consolidada da casa vs. individual por pet e formatação BRL/datas.
  - `links.ts`: construtores seguros de links externos (WhatsApp com ficha pré-preenchida e busca em lojas permitidas por allowlist `https://`).
- `src/data/` — **Persistência local-first**:
  - `storage.ts`: repositório com validação Zod na leitura e fallback seguro.
  - `PawPlanContext.tsx`: estado global com suporte a **Desfazer (Undo Toast)** em ações destrutivas ou de reinício de ciclo (Heurística H3 de Nielsen).
- `src/theme/` — **Design System Tokens**:
  - Espelho tipado dos tokens DTCG em `design/PawPlan-Tokens.dtcg.json` com suporte a **Light Mode (Warm Linen)** e **Dark Mode (Obsidian)**.
- `src/components/` — Componentes acessíveis reutilizáveis (`ProgressRing` em SVG, `StatusPill`, `CategoryMedallion`, `PetCard`, `SegmentedControl`, `SheetModal`, `UndoToast`).
- `app/` — Rotas com **Expo Router** (3 abas: `Início`, `Saúde`, `Despensa` + modal `Preferências`).
- `design/` — Arquivo fonte de design em FigCraft (`PawPlan-DesignSystem.figcraft`) e tokens DTCG (`PawPlan-Tokens.dtcg.json`).

## Segurança & Privacidade (OWASP MASVS)

- **Zero segredos no cliente** e operação 100% offline/local-first.
- **Links externos validados** com protocolo `https://` obrigatório e allowlist de domínios de lojas.
- **Validação de esquema** na fronteira de persistência com Zod e zero `console.log` de dados pessoais.
- **Privacy Manifest iOS** configurado em `app.json` (`NSPrivacyTracking: false`).

## Como rodar

```bash
npm install
npm run typecheck   # TypeScript estrito (tsc --noEmit)
npm test            # Testes unitários do domínio (Jest)
npm run web         # Abre no navegador em viewport mobile
```
