# FRATURA

**FRATURA** é um FPS tático 5v5 original, ambientado em cidades reconstruídas.

O projeto contém a implementação atual do jogo, incluindo movimentação, recuo aprendível, arsenal e o mapa em blocos de **Porto Velho**.

## Tecnologias

- React 19
- TypeScript
- Vite
- Three.js
- Tailwind CSS

## Requisitos

- [Bun](https://bun.sh/) (recomendado), ou
- Node.js e npm

## Executar localmente

### Com Bun

```bash
bun install
bun run dev
```

### Com npm

```bash
npm install
npm run dev
```

O Vite inicia o servidor de desenvolvimento na porta `3000`.

## Verificação e build

```bash
bun run lint
bun run build
```

Com npm:

```bash
npm run lint
npm run build
```

Os arquivos finais de produção são gerados na pasta `dist/`.

## Variáveis de ambiente

O arquivo `.env.example` contém os nomes das variáveis previstas pelo projeto. Copie-o para `.env.local` somente quando precisar configurar integrações que as utilizem:

```bash
cp .env.example .env.local
```

Nunca envie chaves reais, tokens ou arquivos `.env.local` para o GitHub. O `.gitignore` já exclui arquivos `.env*`, mantendo `.env.example` versionado.

## Estrutura

```text
FRATURA/
├── public/
│   └── assets/          # Imagens e recursos visuais do jogo
├── src/
│   ├── components/      # Interface, HUD, menus e ícones
│   ├── game/            # Engine, mapa, agentes, armas e regras
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── .env.example
├── .gitignore
├── bun.lock
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## Publicar no GitHub

Crie um repositório vazio no GitHub com o nome `fratura` e copie a URL HTTPS dele. Na pasta do projeto, execute `PUBLICAR_NO_GITHUB.bat` e informe essa URL quando solicitado.

O script inicializa o Git, cria o commit inicial e envia a branch `main`. É necessário ter o Git instalado e estar autenticado no GitHub.

---

Projeto em desenvolvimento. O conteúdo publicado representa o estado atual dos arquivos recebidos.
