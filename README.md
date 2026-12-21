# FRATURA

Código-fonte do projeto **FRATURA**, um jogo FPS tático.

## Publicação do código

O pacote-fonte foi enviado em partes para evitar limites de tamanho no upload. O workflow **Publish FRATURA source** reúne essas partes, valida o arquivo e extrai os arquivos do projeto para a raiz do repositório automaticamente.

A primeira execução é acionada quando os arquivos em `fratura-parts/` são enviados. Depois da extração, a pasta temporária é removida.

## Executar localmente

Requisitos: Node.js e npm.

```bash
npm install
npm run dev
```

Consulte `package.json` para os demais scripts disponíveis.

> Nota: os PNGs de referência que estavam em `public/assets/aistudio/` não eram referenciados pelo código-fonte e foram omitidos do pacote leve. Consulte `ASSETS.md`.
