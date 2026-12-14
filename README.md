# CodeCity

Explore código como uma cidade 3D. Selecione um edifício para ver quem ele importa e quem depende dele. Na demo, acompanhe um pedido do clique à gravação em SQLite.

![Cidade 3D do próprio CodeCity](demo.png)

## Rodar localmente

Use Node.js 24 ou 26 com npm e navegador com WebGL 2. Testado com Node.js 26.

```sh
npm ci
npm start
```

Abra [127.0.0.1:4173](http://127.0.0.1:4173). Servidor restrito ao computador local. Para encerrar, use Ctrl+C. Não exponha esse servidor de desenvolvimento na internet.

- Arraste para girar, use roda para zoom e botão direito para deslocar. No toque, use um dedo para girar e dois para aproximar ou deslocar.
- Altura cresce com a raiz quadrada das linhas, com teto. Cor indica pasta de primeiro nível, com seis cores reutilizadas. Ruas indicam dependências. Painel do prédio mostra direção e caminhos.
- Busque pelo caminho. Clique no resultado para centralizar. Botão de enquadramento restaura câmera.
- **Abrir projeto** aceita pasta local ou GitHub público no formato `dono/repo` ou URL. Volte em **Demo CodeCity** para executar o checkout.

## Estático e ao vivo

Arquivos importados são lidos como texto no navegador. A aplicação não instala dependências, não avalia os arquivos e não envia conteúdo local ao servidor. GitHub usa a árvore de HEAD e arquivos públicos diretamente no navegador, sem token. Limites da API e mudanças de HEAD durante leitura podem afetar resultados.

Análise aproximada por expressões regulares para imports relativos JS/JSX/TS/TSX, MJS/CJS e imports simples Python. Comentários e strings podem gerar falsos positivos. Aliases, imports dinâmicos calculados, pacotes externos e parte dos imports Python ficam de fora. Até 100 fontes de 150.000 bytes cada, sem pastas ocultas, vendor, build, target, dist e node_modules. Até 600 ruas desenhadas. Lista de relações cobre todos os módulos carregados.

**Finalizar pedido** dispara eventos no cliente e POST local. Servidor transmite NDJSON enquanto executa API, cálculo e INSERT. Arcos amarelos mostram a sequência instrumentada, inclusive travessia HTTP. SQLite em memória começa com ID demo. **Forçar erro** tenta repetir esse ID. Reiniciar servidor apaga pedidos. Intervalos de 550 ms são intencionais para leitura. Tempos indicam chegada desde o clique, sem valor de benchmark.

**Replay** percorre último registro em passos de 800 ms. Pause, arraste a barra ou volte um evento. Retrocesso revê eventos sem repetir operações nem reverter o banco. Trocar projeto limpa histórico.

## Instrumentar outra aplicação

A demo inclui somente pontos explícitos. Para integrar seu próprio serviço em um fork confiável:

1. Monte o mapa de fontes em `server.js` com caminhos relativos estáveis. Use só arquivos autorizados. A demo disponibiliza os textos listados em /demo incluindo arquivos JS nas quatro pastas da aplicação.
2. Adapte `ui/checkout.js` para registrar a ação e `ui/client.js` para chamar seu endpoint autenticado. Mantenha um stream por operação. No servidor, emita uma linha JSON por evento e faça flush. Exemplo de contrato:

```json
["api/orders.js","Receber pedido",false]
["data/store.js","Gravação recusada",true]
```

3. Use caminhos presentes no mapa. Registre entrada, saída e falhas nos pontos relevantes como em `api/orders.js` e `data/store.js`. Remova dados pessoais, SQL sensível e credenciais. Em produção envie mensagens sanitizadas.
4. Conecte o leitor ao callback usado em `app.js`. Preserve ordem e associe cada fluxo a uma operação. O visualizador atual assume uma execução por vez. Para múltiplas requisições, separe por trace ID antes de desenhar.

## Verificação e comunidade

```sh
npm test
npm run build
npx playwright install chromium
# Com npm start em outro terminal
npm run e2e
LIVE=sindresorhus/is npm run e2e
```

E2E sobrescreve demo.png. Variável CHROME aceita caminho de um executável Chromium compatível. Veja [como adicionar linguagens](CONTRIBUTING.md). Licença [MIT](LICENSE).
