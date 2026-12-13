# Campo · registro do motorista (doca e lacre)

Página para o celular: `https://imediato-log.github.io/pesquisa-motorista/campo/`

O motorista entra com usuário e senha, escolhe **Cheguei na doca** ou **Liberação do baú**, digita o número da viagem e tira a foto na hora (só pela câmera). A foto sai com horário e local escritos nela. Na liberação, a página lê o número do lacre na foto e o motorista só confere. O Monitoramento justifica atraso dentro da Torre; o motorista não preenche checklist, PGR nem atraso.

O horário vale o do servidor do Google (a página corrige o relógio do celular e o script guarda a diferença em `desvio_s`).

## Ligar (uma vez)
1. Siga os passos do topo de `campo_api.gs` (Apps Script na conta do Júlio): `iniciar`, `criarUsuario` para cada motorista e implantar como App da Web.
2. Cole o endereço `/exec` em `campo/config.js` (`API_URL`) e publique. Enquanto estiver vazio, a página funciona em modo teste e não envia nada (também com `#teste` no fim do link).
3. Compartilhe a planilha "Torre C&A · Respostas do campo" como Leitor com a conta de serviço da Torre e coloque o ID dela no segredo `[campo]` da Torre.

## Segurança
- Sem o login o script recusa tudo; 5 senhas erradas bloqueiam o usuário por 15 minutos.
- Senhas ficam só como hash no script. Não há nome de pessoa nem CPF: o motorista é o código de usuário.
- A foto vai para uma pasta privada do Drive de quem publicou o script.
