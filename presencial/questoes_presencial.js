/* ============================================================================
   questoes_presencial.js · Pesquisa presencial (Imediato), versão presencial-v1

   ÚNICA FONTE dos textos e das opções da tela presencial.
   - A página (index.html) desenha a tela a partir daqui.
   - O Presencial.gs recebe uma cópia das listas permitidas, gerada a partir
     deste arquivo (mesmo padrão do gerar.js da pesquisa v2.2: o arquivo é
     lido e o objeto QUESTOES, no fim, é inspecionado).

   Origem dos textos:
   - Ficha "Registro rápido da conversa" (findings.md): perguntas e dificuldades.
   - questoes.js v2.2 (somente leitura): tempo_casa, exclusivo, intencao,
     INTENCAO_RISCO, placaRegex, textoMin/textoMax. Copiados sem alteração.
   - Gravidade (Baixa / Média / Alta): confirmada pelo Júlio.

   Cuidado: mudar o TEXTO de uma opção muda o que chega na planilha.
   ============================================================================ */
var QUESTOES = (function () {
  var VERSAO = 'presencial-v2';

  var LISTAS = {
    /* v2.2, exatamente como em questoes.js */
    tempo_casa: ['Menos de 3 meses', 'De 3 meses a 1 ano', 'De 1 a 2 anos', 'Mais de 2 anos'],
    exclusivo: ['Só com a Imediato', 'Também com outras empresas'],
    /* Ficha, exatamente como em findings.md (inclusive maiúsculas e minúsculas) */
    dificuldades: ['rotas/frequência', 'remuneração', 'pagamento/espelho', 'apoio', 'descarregamento', 'horário', 'pessoas', 'outro'],
    /* v2.2, exatamente como em questoes.js */
    intencao: ['Com certeza continuarei', 'Provavelmente continuarei', 'Ainda não sei',
               'Provavelmente não continuarei', 'Com certeza não continuarei'],
    gravidade: ['Baixa', 'Média', 'Alta'],
    sim_nao: ['Sim', 'Não']
  };

  /* v2.2: quem responde "Ainda não sei" ou pior está em risco. */
  var INTENCAO_RISCO = ['Ainda não sei', 'Provavelmente não continuarei', 'Com certeza não continuarei'];
  var INTENCAO_FIRME = ['Com certeza continuarei', 'Provavelmente continuarei'];

  var EXCLUSIVO_OUTRAS = LISTAS.exclusivo[1];  /* "Onde" só aparece com esta opção */
  var DIFICULDADE_OUTRO = 'outro';             /* abre o texto de dificuldade_outro */

  /* Textos da tela, literais da ficha (SPEC seção 2). A página desenha a partir daqui. */
  var TEXTOS = {
    titulo: 'Registro rápido da conversa',
    nome_motorista: 'Nome do motorista', placa: 'Placa',
    tempo_casa: 'Quanto tempo conosco?',
    exclusivo: 'Trabalha só para a Imediato?', exclusivo_onde: 'Onde:',
    continuar_texto: 'O que faz você continuar trabalhando na Imediato?',
    dificuldades: 'Principais dificuldades que você enfrenta?',
    equilibrio_rotas: 'Você sente que existe equilíbrio na distribuição das rotas?',
    empresa_preocupa: 'Você sente que a empresa se preocupa com as necessidades dos motoristas?',
    motivo: 'Motivo:',
    nps: 'Nota de 0 a 10 para recomendar a Imediato para outro motorista?',
    sugestao: 'De alguma sugestão de melhoria.',
    intencao: 'Pensando no agora, a sua intenção é de continuar rodando conosco?',
    pendente: 'Está com algum problema pendente?', pendente_qual: 'Qual?',
    encaminhado_para: 'Encaminhado para (nome)', prazo_retorno: 'Retorno combinado',
    gravidade: 'Classificação do entrevistador (gravidade)',
    salvar: 'Salvar e nova entrevista', enviar: 'Enviar agora'
  };

  return {
    versao: VERSAO, versoesAceitas: ['presencial-v1', 'presencial-v2'], textos: TEXTOS,
    listas: LISTAS,
    intencaoRisco: INTENCAO_RISCO, intencaoFirme: INTENCAO_FIRME,
    EXCLUSIVO_OUTRAS: EXCLUSIVO_OUTRAS, DIFICULDADE_OUTRO: DIFICULDADE_OUTRO,
    npsMin: 0, npsMax: 10,
    placaRegex: '^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$',
    textoMin: 3, textoMax: 150, sugestaoMax: 500
  };
})();

/* Atalhos no mesmo formato do questoes.js original (quem lê o arquivo pode procurar por estes nomes). */
var LISTAS = QUESTOES.listas;
var INTENCAO_RISCO = QUESTOES.intencaoRisco;
