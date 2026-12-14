# Contribuir

Abra uma issue com caso mínimo ou envie PR focado. Não inclua código privado, tokens ou dumps reais. Rode npm ci, npm test, npm run build e o E2E descrito no README. Formate arquivos alterados com npx prettier --write.

## Nova linguagem

1. Em analyze.js, estenda supported com extensões específicas. Essa função filtra pasta e GitHub.
2. Em analyze, inclua extrator de imports e resolução relativos à raiz. Para sintaxe complexa prefira parser estático. Nunca carregue módulos do projeto analisado nem execute scripts de build dele.
3. Retorne um nó por arquivo com path relativo usando barras, group da pasta, lines numérico e links contendo caminhos internos únicos. Ignore referências ausentes e ao próprio arquivo. Preserve ciclos entre arquivos.
4. Em test.js cubra import válido, arquivo ausente, ciclo, comentário e código com efeito colateral que jamais deve rodar. Documente limites no README.
5. Valide seleção, busca e ligações nos dois modos de importação. Instrumentação de execução é separada, conforme contrato NDJSON do README.

Para mudanças visuais, inclua captura de uma pasta pública ou fictícia e confira tela estreita, contraste e interação por teclado.
