<p align="center">
  <img src="docs/images/cover.png" alt="PawPlan — Saúde, despensa e gastos pet em React Native e TypeScript" width="100%" />
</p>

# PawPlan

Um aplicativo mobile **local-first** para organizar a saúde, a despensa por ciclo de dias e a estimativa mensal de gastos de múltiplos pets — construído com **React Native (Expo)** e **TypeScript estrito**.

O PawPlan concentra a rotina da casa em **3 abas enxutas** (`Início`, `Saúde` e `Despensa`) mais um modal discreto de `Preferências`, respondendo de imediato a duas perguntas do dia a dia: *o que está perto de vencer ou acabar agora, e quanto devo gastar no mês com todos os pets?*

**Plataformas:** iOS · Android · Web (via Expo)  
**Stack:** React Native · Expo Router · TypeScript (strict) · Zod · React Native SVG · AsyncStorage · Jest  
**Design System:** FigCraft + Tokens W3C DTCG (`design/PawPlan-Tokens.dtcg.json`) · Light & Dark Mode

---

## Preview

<table>
  <tr>
    <td align="center" width="25%">
      <img src="docs/images/01-inicio.png" alt="Início — Resumo geral e estimativa mensal" width="210" /><br />
      <sub><strong>Início · Casa &amp; filtro por pet</strong></sub>
    </td>
    <td align="center" width="25%">
      <img src="docs/images/02-saude.png" alt="Saúde — Vacinas, plano incluso e WhatsApp" width="210" /><br />
      <sub><strong>Saúde · Plano incluso &amp; WhatsApp</strong></sub>
    </td>
    <td align="center" width="25%">
      <img src="docs/images/03-despensa.png" alt="Despensa — Ciclo em dias e recompra rápida" width="210" /><br />
      <sub><strong>Despensa · Ciclo em dias</strong></sub>
    </td>
    <td align="center" width="25%">
      <img src="docs/images/04-preferencias-dark.png" alt="Preferências — Modo Escuro e loja padrão" width="210" /><br />
      <sub><strong>Preferências · Modo Escuro</strong></sub>
    </td>
  </tr>
</table>

---

## Funcionalidades

- **Visão geral da casa com filtro em 1 toque (`Início`):** exibe todos os pets cadastrados (gatos, cães e outras espécies), os próximos cuidados ordenados por urgência e a **estimativa mensal consolidada** (`valores estimados`). Tocar em qualquer card de pet filtra instantaneamente alertas e gastos só para aquele pet; tocar de novo volta para a casa toda.
- **Saúde com suporte a plano de saúde (`Saúde`):** organiza vacinas, check-ups e higiene por pet. No cadastro de novos registros, o switch **Coberto pelo plano de saúde** marca procedimentos como `Plano · incluso` (valor `R$ 0`, sem inflar o orçamento) ou registra apenas a coparticipação.
- **Agendamento direto via WhatsApp:** em vez de simular uma agenda fictícia de clínica, o app monta a mensagem pronta com nome, espécie, peso e procedimento do pet e abre o WhatsApp da clínica favorita (ou direciona para *Preferências* caso nenhum número esteja salvo).
- **Despensa por ciclo humano em dias (`Despensa`):** acompanha ração, sachês e areia por duração média (*"Comprada há 41 dias · dura ~45 dias"*), com anel de progresso em SVG, aviso considerando prazo de frete, botão de recompra rápida na loja padrão (**Petlove**, **Cobasi**, **Petz** ou **Mercado Livre**) e reinício de ciclo em 1 toque.
- **Prevenção de erro com *Desfazer* (Heurística H3):** marcar uma vacina como feita ou reiniciar o ciclo de um item da despensa exibe um *Undo Toast* por 5 segundos para reverter toques acidentais.
- **Design System Light & Dark + Acessibilidade:** tokens semânticos *Warm Linen* (Claro) e *Obsidian* (Escuro), alternância de tema ao vivo, contraste validado, estados vazios acolhedores e `hitSlop` de `44×44pt` em links compactos.

---

## Arquitetura

```mermaid
flowchart LR
    subgraph UI["Camada de Apresentação"]
        Routes["Expo Router (app/)<br/>Início · Saúde · Despensa · Preferências"]
        Components["src/components/<br/>ProgressRing · PetCard · StatusPill<br/>SegmentedControl · SheetModal · UndoToast"]
        Theme["src/theme/<br/>ThemeProvider · Tokens DTCG (Light & Dark)"]
    end

    subgraph Data["Camada de Estado & Persistência (src/data/)"]
        Context["PawPlanContext<br/>Estado global + Undo Toast"]
        Repo["localPawPlanRepository<br/>Validação Zod + AsyncStorage"]
    end

    subgraph Domain["Domínio Puro em TypeScript (src/domain/)"]
        Types["types.ts<br/>Schemas Zod & Modelos"]
        Calc["calculations.ts<br/>Ciclos · Alertas · Rateio · Plano de Saúde"]
        Links["links.ts<br/>WhatsApp sanitizado · Allowlist HTTPS"]
    end

    Routes --> Components
    Routes --> Theme
    Routes <--> Context
    Context --> Repo
    Context --> Calc
    Routes --> Links
    Repo --> Types
    Calc --> Types
```

### Estrutura do Projeto

```text
PawPlan/
├── app/                         # Rotas enxutas com Expo Router
│   ├── _layout.tsx              # Providers (SafeArea, Theme, PawPlan) + UndoToast
│   ├── preferences.tsx          # Modal iOS-style de loja padrão, clínica e tema
│   └── (tabs)/
│       ├── _layout.tsx          # Navegação inferior de 3 abas
│       ├── index.tsx            # Início (Meus pets, alertas e estimativa mensal)
│       ├── health.tsx           # Saúde (vacinas, check-up, plano de saúde e WhatsApp)
│       └── pantry.tsx           # Despensa (anel SVG, ciclo em dias e recompra)
├── src/
│   ├── domain/                  # Regras de negócio puras (0 dependência de React)
│   │   ├── types.ts             # Modelos de domínio e schemas Zod
│   │   ├── calculations.ts      # Cálculos determinísticos de ciclos e gastos
│   │   ├── links.ts             # Construtores seguros de links externos
│   │   └── __tests__/           # 12 testes unitários em Jest
│   ├── data/                    # Repositório local-first, seed inicial e Contexto
│   ├── theme/                   # Tokens semânticos Light & Dark
│   └── components/              # Primitivos de interface reutilizáveis
├── design/                      # PawPlan-DesignSystem.figcraft + PawPlan-Tokens.dtcg.json
└── docs/images/                 # Capa e capturas de tela da documentação
```

---

## Principais Decisões de Engenharia

- **Domínio puro, determinístico e desacoplado do React (`src/domain/`):** todas as funções de data e ciclo (`getPantryCycleStatus`, `getCareDueStatus`, `buildUpcomingList`) recebem `now: Date` por parâmetro em vez de chamar `new Date()` internamente. Isso elimina testes frágeis dependentes do relógio do sistema e permite reutilizar a regra em mobile, web ou backend.

- **Rateio proporcional de gastos da casa vs. pet individual (`calculateMonthlySpend`):** itens da despensa têm custo normalizado para 30 dias pelo ciclo de cada produto. Na visão geral somam integralmente; ao filtrar por um único pet, itens compartilhados são divididos proporcionalmente enquanto cuidados individuais entram 100% no pet correspondente — e procedimentos cobertos pelo plano com valor `0` não distorcem a estimativa.

```ts
export function calculateMonthlySpend(params: {
  pets: Pet[];
  careRecords: CareRecord[];
  pantryItems: PantryItem[];
  selectedPetId: string | null;
}): MonthlySpendSummary {
  let foodBRL = 0;
  for (const item of params.pantryItems) {
    if (params.selectedPetId && !item.sharedWithPetIds.includes(params.selectedPetId)) {
      continue;
    }
    const monthlyNormalized = (item.estimatedCostBRL / item.cycleDays) * 30;
    const shareDivisor = params.selectedPetId ? Math.max(1, item.sharedWithPetIds.length) : 1;
    foodBRL += monthlyNormalized / shareDivisor;
  }
  // ...
}
```

- **Validação na fronteira com Zod + TypeScript estrito:** o `tsconfig.json` habilita `"strict": true` e `"noUncheckedIndexedAccess": true` (zero `any`). Ao hidratar o armazenamento local, o snapshot passa por `AppStateSnapshotSchema.safeParse()`, recuperando o app com segurança caso exista dado inválido ou corrompido.
- **Segurança & Privacidade Mobile (OWASP MASVS):** operação 100% offline sem chaves secretas no cliente, *Privacy Manifest* iOS declarado em `app.json` (`NSPrivacyTracking: false`), zero `console.log` de PII, sanitização de telefone antes de montar links `wa.me` e validação estrita de protocolo `https://` com allowlist fixa de lojas em `src/domain/links.ts`.
- **Persistência desacoplada por interface (`PawPlanRepository`):** toda leitura e escrita local passa por uma interface limpa em `src/data/storage.ts`, permitindo plugar sincronização em nuvem (ex.: Supabase/API) no futuro sem alterar telas nem regras de domínio.

---

## Limitações Conhecidas & Trade-offs do MVP

| Área | Decisão atual (MVP local-first) | Evolução planejada para produção |
|---|---|---|
| **Preços de ração e insumos** | Valores **estimados manualmente** pelo tutor (Petlove, Petz e Cobasi não oferecem API pública de preços; scraping direto no app foi evitado por fragilidade). | Backend / Edge Function integrado à API oficial do catálogo com cache de preços e deep link para o carrinho. |
| **Planos de saúde pet** | Cobertura marcada manualmente (`Plano · incluso` ou coparticipação), sem consulta automática de carência ou limite anual. | Integração autenticada via backend com operadoras (ex.: Petlove Saúde) para consultar cobertura e rede credenciada. |
| **Persistência** | Armazenamento apenas no dispositivo (`AsyncStorage` / `localStorage`), sem sync entre múltiplos aparelhos. | Sincronização opcional via `PawPlanRepository` usando OAuth PKCE e políticas RLS por usuário (`auth.uid()`). |
| **Notificações** | Alertas exibidos dentro do app conforme janelas de 5 e 7 dias configuradas em Preferências. | Agendamento local com `expo-notifications` ao criar ou reiniciar ciclos. |

---

## Como Rodar & Testes

### Requisitos
- Node.js 18+ (LTS) e npm

### Rodar localmente
```bash
npm install
npm run web        # Abre no navegador em viewport mobile (http://localhost:8081)
# ou:
npm run ios        # Simulador iOS (requer Xcode)
npm run android    # Emulador Android
```

### Verificação de tipos e testes unitários
```bash
npm run typecheck  # tsc --noEmit (TypeScript estrito)
npm test           # Executa os 12 testes unitários em Jest
```

A suíte de testes (`src/domain/__tests__/`) roda de forma determinística e cobre:
- Cálculo de dias decorridos, dias restantes, progresso e urgência de ciclos da despensa
- Janelas de vencimento de cuidados (`overdue`, `due_soon`, `ok`) e badges por pet
- Ordenação de alertas e filtro por pet individual vs. visão geral da casa
- Rateio proporcional de gastos compartilhados vs. individuais
- Formatação de procedimentos cobertos por plano de saúde (`Plano · incluso` e coparticipação) sem inflar o orçamento
- Sanitização de números de telefone brasileiros, geração de mensagem WhatsApp, allowlist `https://` de lojas e rejeição de esquemas inseguros (`http:`, `javascript:`)

---

## Próximos Passos

- **Notificações locais agendadas (`expo-notifications`)** disparadas automaticamente nas janelas de 5 e 7 dias
- **Edição e exclusão completa de pets, itens e registros** com confirmação segura e *Desfazer*
- **Testes de fluxo de interface** com React Native Testing Library + CI no GitHub Actions (`typecheck` + `test`)
- **Sincronização em nuvem opcional** aproveitando o contrato `PawPlanRepository`

---

## Autora & Copyright

Criado por **Elizandra Souza**.

© 2026 Elizandra Souza. Todos os direitos reservados.  
Este repositório está disponível publicamente para **avaliação de portfólio e processos seletivos**. Redistribuição, uso comercial ou publicação derivada sem autorização prévia não é permitida.
