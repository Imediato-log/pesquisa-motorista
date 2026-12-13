/**
 * Torre C&A · Campo — recebe os registros dos motoristas (página /campo do site da pesquisa).
 * Guarda a foto numa pasta do Drive de quem publicou e uma linha por envio numa planilha de respostas.
 * A Torre só LÊ essa planilha (como faz com as respostas do Forms). Nada de nome de pessoa: o motorista é identificado só pelo usuário de acesso.
 *
 * PUBLICAR (uma vez):
 *  1. script.google.com > Novo projeto > cole este arquivo.
 *  2. Execute a função  iniciar  (autorize o Drive e a Planilha). Ela cria a pasta, a planilha e a chave secreta. Veja o resultado em "Execuções" / Registro.
 *  3. Para cada motorista: troque USUARIO e SENHA dentro de  criarUsuario , execute, e depois APAGUE a senha do código.
 *     NUNCA crie uma versão/implantação com a senha escrita no código.
 *  4. Implantar > Nova implantação > App da Web > Executar como: Eu > Quem tem acesso: Qualquer pessoa. Copie o endereço /exec para campo/config.js.
 *  5. Compartilhe a planilha "Torre C&A · Respostas do campo" como Leitor com a conta de serviço da Torre.
 * Mudou o código? Implantar > Gerenciar implantações > editar > Nova versão.
 */
var PREFIXO_PLANILHA = 'Torre C&A · Respostas do campo';
var PASTA_NOME = 'Fotos do campo';
var COLUNAS = ['servidor_em', 'usuario', 'momento', 'id_viagem', 'lacre', 'foto_url', 'latitude', 'longitude', 'precisao_m', 'cliente_em', 'desvio_s', 'mapa'];
var MAX_FOTO = 8 * 1024 * 1024;
var VALIDADE_H = 14;

function props() { return PropertiesService.getScriptProperties(); }
function sha(txt) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, txt).map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('');
}
function resp(obj) { return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON); }

function iniciar() {
  var p = props();
  if (!p.getProperty('SEGREDO')) p.setProperty('SEGREDO', Utilities.getUuid() + Utilities.getUuid());
  if (!p.getProperty('PASTA_ID')) p.setProperty('PASTA_ID', DriveApp.createFolder(PASTA_NOME).getId());
  if (!p.getProperty('PLANILHA_ID')) {
    var ss = SpreadsheetApp.create(PREFIXO_PLANILHA);
    var aba = ss.getSheets()[0]; aba.setName('Respostas');
    aba.getRange(1, 1, 1, COLUNAS.length).setValues([COLUNAS]); aba.setFrozenRows(1);
    aba.getRange('D:E').setNumberFormat('@');   // ID da viagem e lacre como texto (não perde zero à esquerda)
    p.setProperty('PLANILHA_ID', ss.getId());
  }
  Logger.log('Planilha: ' + SpreadsheetApp.openById(p.getProperty('PLANILHA_ID')).getUrl());
}

/** Edite USUARIO e SENHA, execute, e depois apague a senha daqui. Rode de novo para trocar a senha. */
function criarUsuario() {
  var USUARIO = 'm01', SENHA = 'TROQUE-AQUI';
  if (!/^[a-z0-9._-]{2,20}$/.test(USUARIO) || SENHA.length < 8 || SENHA === 'TROQUE-AQUI') throw new Error('Defina USUARIO (a-z, 0-9) e uma SENHA de 8+ caracteres.');
  var p = props(), u = JSON.parse(p.getProperty('USUARIOS') || '{}');
  var sal = Utilities.getUuid().slice(0, 8);
  u[USUARIO] = sal + ':' + sha(sal + SENHA);
  p.setProperty('USUARIOS', JSON.stringify(u));
  Logger.log('Usuário ' + USUARIO + ' salvo.');
}
function removerUsuario() {
  var USUARIO = 'm01';
  var p = props(), u = JSON.parse(p.getProperty('USUARIOS') || '{}');
  delete u[USUARIO]; p.setProperty('USUARIOS', JSON.stringify(u));
}

function assinar(usuario, exp) {
  var msg = usuario + '|' + exp;
  var mac = Utilities.computeHmacSha256Signature(msg, props().getProperty('SEGREDO'));
  return Utilities.base64EncodeWebSafe(msg) + '.' + Utilities.base64EncodeWebSafe(mac);
}
function validar(token) {
  try {
    var partes = String(token).split('.');
    var msg = Utilities.newBlob(Utilities.base64DecodeWebSafe(partes[0])).getDataAsString();
    if (assinar(msg.split('|')[0], msg.split('|')[1]) !== token) return null;
    if (Number(msg.split('|')[1]) < Date.now()) return null;
    var usuario = msg.split('|')[0];
    if (!JSON.parse(props().getProperty('USUARIOS') || '{}')[usuario]) return null;   // usuário removido: a sessão cai na hora
    return usuario;
  } catch (e) { return null; }
}

function login(p) {
  var usuario = String(p.usuario || '').toLowerCase().trim();
  var cache = CacheService.getScriptCache(), chave = 'f_' + usuario;
  if (Number(cache.get(chave) || 0) >= 5) return {ok: false, erro: 'bloqueado'};
  var u = JSON.parse(props().getProperty('USUARIOS') || '{}')[usuario];
  var ok = false;
  if (u) { var s = u.split(':'); ok = sha(s[0] + String(p.senha || '')) === s[1]; }
  if (!ok) { cache.put(chave, String(Number(cache.get(chave) || 0) + 1), 900); return {ok: false, erro: 'credenciais'}; }
  cache.remove(chave);
  var exp = Date.now() + VALIDADE_H * 3600 * 1000;
  return {ok: true, token: assinar(usuario, exp), servidor_ms: Date.now()};
}

function assinaturaImagem(b) {
  var x = b.map(function (v) { return (v + 256) % 256; });
  return x[0] === 0xFF && x[1] === 0xD8 && x[2] === 0xFF;
}

function enviar(p, usuario) {
  var momento = p.momento === 'Liberação' ? 'Liberação' : p.momento === 'Encosta' ? 'Encosta' : '';
  var idv = String(p.id_viagem || '').replace(/\s+/g, '');
  var lacre = String(p.lacre || '').replace(/[^0-9A-Za-z-]/g, '').slice(0, 40);
  var lat = Number(p.latitude), lon = Number(p.longitude), prec = Number(p.precisao_m);
  if (!momento || !/^\d{6,12}$/.test(idv)) return {ok: false, erro: 'dados'};
  if (momento === 'Liberação' && !lacre) return {ok: false, erro: 'lacre'};
  if (p.latitude === '' || p.longitude === '' || p.latitude == null || p.longitude == null || !isFinite(lat) || !isFinite(lon) ||
      Math.abs(lat) > 90 || Math.abs(lon) > 180 || (lat === 0 && lon === 0)) return {ok: false, erro: 'local'};
  var cache = CacheService.getScriptCache(), chaveLimite = 'n_' + usuario;
  if (Number(cache.get(chaveLimite) || 0) >= 30) return {ok: false, erro: 'limite'};   // no máximo 30 envios por hora por usuário
  if (String(p.foto || '').length > MAX_FOTO * 1.4) return {ok: false, erro: 'foto'};
  var bytes = Utilities.base64Decode(String(p.foto || ''));
  if (bytes.length < 1000 || bytes.length > MAX_FOTO || !assinaturaImagem(bytes)) return {ok: false, erro: 'foto'};
  cache.put(chaveLimite, String(Number(cache.get(chaveLimite) || 0) + 1), 3600);
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return {ok: false, erro: 'ocupado'};   // antes de criar a foto: não sobra arquivo sem linha
  try {
  var agora = new Date();
  var carimbo = Utilities.formatDate(agora, 'America/Sao_Paulo', 'dd/MM/yyyy HH:mm:ss');
  var nome = (momento === 'Liberação' ? 'lacre' : 'doca') + '_' + idv + '_' + Utilities.formatDate(agora, 'America/Sao_Paulo', 'yyyyMMdd-HHmmss') + '.jpg';
  var arq = DriveApp.getFolderById(props().getProperty('PASTA_ID')).createFile(Utilities.newBlob(bytes, 'image/jpeg', nome));
  var cliente = Number(p.cliente_ms) || 0;
  var desvio = cliente ? Math.round((cliente - agora.getTime()) / 1000) : '';
  var link = 'https://drive.google.com/file/d/' + arq.getId() + '/view';
  var mapa = 'https://maps.google.com/?q=' + lat + ',' + lon;
    SpreadsheetApp.openById(props().getProperty('PLANILHA_ID')).getSheetByName('Respostas')
      .appendRow([carimbo, usuario, momento, idv, lacre, link, lat, lon, isFinite(prec) ? Math.round(prec) : '', cliente ? Utilities.formatDate(new Date(cliente), 'America/Sao_Paulo', 'dd/MM/yyyy HH:mm:ss') : '', desvio, mapa]);
  } finally { lock.releaseLock(); }
  return {ok: true, servidor_em: carimbo};
}

function doPost(e) {
  try {
    var p = JSON.parse(e.postData.contents);
    if (p.acao === 'ping') return resp({ok: true, servidor_ms: Date.now()});
    if (p.acao === 'login') return resp(login(p));
    var usuario = validar(p.token);
    if (!usuario) return resp({ok: false, erro: 'sessao'});
    if (p.acao === 'enviar') return resp(enviar(p, usuario));
    return resp({ok: false, erro: 'acao'});
  } catch (err) {
    return resp({ok: false, erro: 'falha'});
  }
}
