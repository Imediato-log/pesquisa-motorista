/* ============================================================================
   config_presencial.js · o Júlio preenche DEPOIS de rodar criarColetorPresencial()
   no Apps Script (a URL e o entry saem na aba Config da planilha).

   Enquanto FORM_RESPONSE_URL e ENTRY_PAYLOAD estiverem vazios, a página fica em
   MODO TESTE: mostra o que seria enviado e NÃO envia nada.
   Dica: com o site publicado, o link terminando em  #teste  ensaia sem enviar.
   ============================================================================ */
var CONFIG = {
  FORM_RESPONSE_URL: 'https://docs.google.com/forms/d/e/1FAIpQLScQQ-3dr7YjtpicKJHF63VRRAYuqQ58AlHrZB85-UvBTdvhZQ/formResponse',
  ENTRY_PAYLOAD: 'entry.213287539'
};
