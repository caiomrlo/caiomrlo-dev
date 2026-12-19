# Caio Murillo Dev — Link da Bio

Landing page curta, minimalista e responsiva criada para o link da bio do Instagram de **Caio Murillo Dev**, reunindo materiais, prompts e conteúdos dos vídeos em uma experiência rápida e visual.

## Como rodar localmente

Requer [Node.js](https://nodejs.org/) instalado. No diretório do projeto, execute:

```bash
npm start
```

O site ficará disponível em `http://localhost:3000`.

## Como adicionar novos materiais

O modal full-screen é orientado a dados e pode ser reutilizado em qualquer novo botão:

1. **Adicione o botão em `index.html`** dentro de `.cm-links__list`, definindo um identificador único em `data-modal-trigger="id-do-material"`.
2. **Cadastre o conteúdo em `assets/js/main.js`** dentro do objeto `MODAL_CONTENTS` usando o mesmo identificador, combinando blocos do tipo `prompt`, `callout` ou `link`:

```js
'id-do-material': {
  title: 'Título do Material',
  subtitle: 'Breve instrução para o seguidor.',
  blocks: [
    {
      type: 'prompt',
      title: 'Título do prompt',
      content: 'Texto completo do prompt...'
    },
    {
      type: 'callout',
      title: 'Dica:',
      text: 'Observação importante.'
    }
  ]
}
```
