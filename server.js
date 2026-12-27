// Barbearia Ramos — site de agendamento em ARQUIVO UNICO (Node puro, sem dependências)
// Pagina e logo vao embutidas aqui dentro: e so subir este server.js + package.json.
// Banco: Turso (grátis) se TURSO_DATABASE_URL + TURSO_AUTH_TOKEN estiverem
// definidos; senão arquivo local data/db.json (só pra testar no computador).
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// ---------- pagina e logo embutidas (arquivo unico, sem pasta public) ----------
const INDEX_HTML = "<!DOCTYPE html>\n<html lang=\"pt-BR\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<title>Barbearia Ramos — Agende seu horário</title>\n<style>\n  * { box-sizing: border-box; margin: 0; font-family: system-ui, -apple-system, sans-serif; }\n  body { background: #0a0a0a; color: #f5f0e1; max-width: 560px; margin: 0 auto; padding-bottom: 40px; }\n  .hero img { width: 100%; display: block; }\n  .slogan { text-align: center; color: #d4af37; font-size: 20px; font-style: italic; padding: 14px 10px 4px; }\n  .hours { text-align: center; color: #b8ab84; font-size: 14px; padding-bottom: 14px; }\n  h2 { color: #d4af37; font-size: 17px; letter-spacing: 1px; text-transform: uppercase; margin: 22px 16px 10px; }\n  .card { background: #161410; border: 1px solid #3a3220; border-radius: 14px; margin: 0 16px; padding: 6px 14px; }\n  .svc { display: flex; justify-content: space-between; align-items: center; padding: 12px 2px; border-bottom: 1px solid #2a2517; cursor: pointer; }\n  .svc:last-child { border-bottom: none; }\n  .svc.sel { background: #241d0d; border-radius: 8px; padding-left: 8px; padding-right: 8px; }\n  .svc .price { color: #d4af37; font-weight: 700; white-space: nowrap; }\n  .svc .note { color: #b8ab84; font-size: 12px; font-weight: 400; }\n  .days { display: flex; gap: 8px; overflow-x: auto; padding: 2px 16px; }\n  .day { flex: 0 0 auto; background: #161410; border: 1px solid #3a3220; color: #f5f0e1; border-radius: 12px; padding: 10px 12px; text-align: center; cursor: pointer; font-size: 13px; }\n  .day.sel { background: #d4af37; color: #0a0a0a; font-weight: 700; }\n  .day small { display: block; font-size: 11px; opacity: .8; }\n  .slots { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin: 0 16px; }\n  .slot { background: #161410; border: 1px solid #3a3220; color: #f5f0e1; border-radius: 10px; padding: 11px 0; text-align: center; cursor: pointer; font-size: 15px; }\n  .slot.sel { background: #d4af37; color: #0a0a0a; font-weight: 700; }\n  .slot.off { opacity: .35; text-decoration: line-through; cursor: not-allowed; }\n  .form { margin: 0 16px; display: grid; gap: 10px; }\n  input, select { width: 100%; background: #161410; border: 1px solid #3a3220; color: #f5f0e1; border-radius: 10px; padding: 13px; font-size: 16px; }\n  .btn { display: block; width: calc(100% - 32px); margin: 18px 16px 0; background: linear-gradient(#e8c65a, #c39a2b); color: #0a0a0a; border: none; border-radius: 14px; padding: 16px; font-size: 17px; font-weight: 800; cursor: pointer; text-align: center; text-decoration: none; }\n  .btn.ghost { background: #161410; color: #d4af37; border: 1px solid #d4af37; }\n  .btn.small { width: auto; margin: 0; padding: 8px 12px; font-size: 13px; border-radius: 9px; }\n  .msg { margin: 14px 16px 0; padding: 13px; border-radius: 12px; font-size: 15px; display: none; }\n  .msg.ok { display: block; background: #12300f; border: 1px solid #2e7d32; }\n  .msg.err { display: block; background: #330f0f; border: 1px solid #b03a3a; }\n  .appt { padding: 12px 2px; border-bottom: 1px solid #2a2517; }\n  .appt:last-child { border-bottom: none; }\n  .appt .row { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; }\n  .appt .time { color: #d4af37; font-weight: 800; font-size: 17px; }\n  .appt .sub { color: #b8ab84; font-size: 13px; margin-top: 2px; }\n  .badge { background: #b03a3a; color: #fff; border-radius: 99px; padding: 1px 8px; font-size: 12px; font-weight: 700; }\n  .hidden { display: none !important; }\n  label { font-size: 13px; color: #b8ab84; display: grid; gap: 5px; }\n  .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }\n  .svc-edit { display: grid; grid-template-columns: 1fr 90px; gap: 8px; margin-bottom: 8px; }\n  .svc-edit input { padding: 9px; font-size: 14px; }\n  .actions { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 10px; }\n  .actions .btn { width: 100%; margin: 0; padding: 14px 8px; font-size: 15px; border-radius: 11px; }\n  .btn.yes { background: linear-gradient(#3fae4a, #237a2e); color: #fff; }\n  .btn.no { background: #2a1414; color: #ff9a9a; border: 1px solid #b03a3a; }\n  .status-ok { color: #6fdc7c; font-weight: 700; }\n  .status-no { color: #ff9a9a; font-weight: 700; }\n  .status-wait { color: #d4af37; font-weight: 700; }\n  .fin-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 0 16px; }\n  .fin-box { background: #161410; border: 1px solid #3a3220; border-radius: 14px; padding: 14px; }\n  .fin-box.wide { grid-column: 1 / -1; border-color: #d4af37; text-align: center; }\n  .fin-box small { display: block; color: #b8ab84; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; }\n  .fin-box strong { display: block; color: #d4af37; font-size: 24px; margin-top: 4px; }\n  .fin-box.wide strong { font-size: 34px; }\n  .hist { padding: 10px 2px; border-bottom: 1px solid #2a2517; display: flex; justify-content: space-between; gap: 8px; }\n  .hist:last-child { border-bottom: none; }\n  .hist .sub { color: #b8ab84; font-size: 13px; }\n  .hist .val { color: #6fdc7c; font-weight: 800; white-space: nowrap; }\n  .hist .val.neg { color: #ff9a9a; }\n  .tag { background: #241d0d; color: #d4af37; border: 1px solid #d4af37; border-radius: 99px; padding: 0 7px; font-size: 11px; font-weight: 700; }\n  .fin-box.profit { border-color: #2e7d32; }\n  .fin-box.profit strong { color: #6fdc7c; }\n  .fin-box.profit.loss strong { color: #ff9a9a; }\n  .modal input.txt { font-size: 17px; font-weight: 400; text-align: left; padding: 13px; color: #f5f0e1; }\n  .modal .form { margin: 0; }\n  .hist .right { display: grid; gap: 6px; justify-items: end; }\n  .modal-bg { position: fixed; inset: 0; background: rgba(0,0,0,.78); z-index: 50; display: flex; align-items: flex-end; justify-content: center; }\n  .modal { background: #161410; border: 1px solid #d4af37; border-radius: 20px 20px 0 0; width: 100%; max-width: 560px; padding: 22px 18px 28px; }\n  .modal h3 { color: #d4af37; font-size: 21px; margin-bottom: 8px; }\n  .modal .who { font-size: 16px; line-height: 1.45; }\n  .modal .hint { color: #b8ab84; font-size: 14px; line-height: 1.45; margin: 10px 0 14px; }\n  .modal label { font-size: 14px; }\n  .modal input { font-size: 24px; font-weight: 800; text-align: center; padding: 16px; color: #6fdc7c; }\n  .modal .actions { margin-top: 16px; }\n  .modal .msg { margin: 12px 0 0; }\n  .fee-notice { margin: 18px 16px 0; background: #2a1d05; border: 2px solid #d4af37; border-radius: 14px; padding: 14px; font-size: 16px; line-height: 1.45; }\n  .fee-notice strong { color: #ffd95e; }\n  .fee-sub { color: #d8c690; font-size: 13px; margin-top: 6px; }\n  .fee-badge { margin-top: 6px; background: #3a2405; border: 1px solid #d4af37; color: #ffd95e; border-radius: 10px; padding: 8px 10px; font-weight: 700; font-size: 14px; }\n  .fee-toggle { margin: 12px 0; background: #241d0d; border: 1px solid #d4af37; border-radius: 12px; padding: 12px; }\n  .fee-toggle label { display: flex; gap: 10px; align-items: center; font-size: 15px; color: #f5f0e1; }\n  .fee-toggle input { width: 22px; height: 22px; accent-color: #d4af37; flex: 0 0 auto; }\n  .fee-toggle .sub { color: #b8ab84; font-size: 13px; margin-top: 6px; }\n</style>\n</head>\n<body>\n<div class=\"hero\"><img src=\"/logo.jpg\" alt=\"Barbearia Ramos\"></div>\n<div class=\"slogan\">Seu estilo, nossa prioridade!</div>\n<div class=\"hours\" id=\"hours\"></div>\n\n<div id=\"booking\">\n  <h2>1. Escolha o serviço</h2>\n  <div id=\"services\"></div>\n  <h2>2. Escolha o dia</h2>\n  <div class=\"days\" id=\"days\"></div>\n  <h2>3. Escolha o horário</h2>\n  <div class=\"slots\" id=\"slots\"></div>\n  <h2>4. Seus dados</h2>\n  <div class=\"form\">\n    <input id=\"name\" placeholder=\"Seu nome\" autocomplete=\"name\">\n    <input id=\"whatsapp\" placeholder=\"Seu WhatsApp com DDD\" inputmode=\"tel\" autocomplete=\"tel\">\n  </div>\n  <div class=\"fee-notice\" id=\"feeNotice\">⚠️ <strong id=\"feeNoticeText\">Em caso de não comparecimento no horário marcado, no seu próximo corte será cobrada uma taxa de R$ 5,00.</strong>\n    <div class=\"fee-sub\">Ao tocar em “Confirmar horário”, você concorda com essa taxa.</div>\n  </div>\n  <div class=\"msg\" id=\"msg\"></div>\n  <button class=\"btn\" id=\"confirm\">Confirmar horário</button>\n  <a class=\"btn ghost hidden\" id=\"notify\" target=\"_blank\" rel=\"noopener\">Avisar o barbeiro no WhatsApp</a>\n  <button class=\"btn ghost\" id=\"openBarber\">🔒 ÁREA DO BARBEIRO</button>\n</div>\n\n<div id=\"barber\" class=\"hidden\">\n  <h2>Área do barbeiro <span class=\"badge hidden\" id=\"newBadge\"></span></h2>\n  <div id=\"loginBox\" class=\"form\">\n    <p id=\"loginHint\" style=\"color:#b8ab84;font-size:14px\"></p>\n    <input id=\"password\" type=\"password\" placeholder=\"Senha do painel\">\n    <button class=\"btn\" id=\"loginBtn\" style=\"width:100%;margin:0\">Entrar</button>\n  </div>\n  <div id=\"panel\" class=\"hidden\">\n    <div class=\"actions\" style=\"margin:4px 16px 6px\">\n      <button class=\"btn yes\" id=\"openManual\">✂️ Lançar corte</button>\n      <button class=\"btn no\" id=\"openExpense\">➖ Lançar despesa</button>\n    </div>\n    <p style=\"margin:0 16px 8px;color:#b8ab84;font-size:13px\">Cortou sem agendamento? Lança aqui. Comprou produto? Lança a despesa. No fim do mês aparece o lucro certinho.</p>\n    <div class=\"form\"><label>Dia da agenda<input type=\"date\" id=\"agendaDate\"></label></div>\n    <h2>Agenda do dia</h2>\n    <div class=\"card\" id=\"agenda\"></div>\n    <h2>💰 Financeiro</h2>\n    <div class=\"form\"><label>Mês<input type=\"month\" id=\"finMonth\"></label></div>\n    <div class=\"fin-grid\" id=\"finGrid\" style=\"margin-top:12px\"></div>\n    <h2>Clientes que apareceram no mês</h2>\n    <div class=\"card\" id=\"finHistory\"></div>\n    <h2>Despesas do mês</h2>\n    <div class=\"card\" id=\"finExpenses\"></div>\n    <h2>Configurações</h2>\n    <div class=\"form\">\n      <label>WhatsApp do barbeiro (recebe aviso de agendamento)<input id=\"cfgWhatsapp\" inputmode=\"tel\" placeholder=\"DDD + número\"></label>\n      <div class=\"grid2\">\n        <label>Abre às (hora)<input id=\"cfgOpen\" type=\"number\" min=\"0\" max=\"23\"></label>\n        <label>Fecha às (hora)<input id=\"cfgClose\" type=\"number\" min=\"1\" max=\"24\"></label>\n      </div>\n      <label>Dias abertos (ex.: 1,2,3,4,5,6 = seg a sáb)<input id=\"cfgDays\"></label>\n      <label>Taxa por falta (R$) — 0 desliga o aviso e a taxa<input id=\"cfgNoShowFee\" inputmode=\"decimal\" placeholder=\"Ex.: 5 ou 5,00\"></label>\n      <h2 style=\"margin:10px 0 4px\">Preços</h2>\n      <div id=\"cfgServices\"></div>\n      <button class=\"btn\" id=\"saveCfg\" style=\"width:100%;margin:0\">Salvar configurações</button>\n      <label>Trocar senha — senha atual<input id=\"pwCurrent\" type=\"password\"></label>\n      <label>Senha nova<input id=\"pwNext\" type=\"password\"></label>\n      <button class=\"btn ghost\" id=\"savePw\" style=\"width:100%;margin:0\">Trocar senha</button>\n    </div>\n  </div>\n  <div class=\"msg\" id=\"bmsg\"></div>\n  <button class=\"btn ghost\" id=\"backBtn\">← Voltar pro agendamento</button>\n</div>\n\n<div id=\"paidModal\" class=\"modal-bg hidden\">\n  <div class=\"modal\">\n    <h3 id=\"paidTitle\">Confirmar valor recebido</h3>\n    <div class=\"who\" id=\"paidWho\"></div>\n    <p class=\"hint\">Se ele fez só parte do serviço ou pagou outro valor, altere abaixo. É esse valor que entra no financeiro do mês.</p>\n    <div id=\"paidFeeRow\" class=\"fee-toggle hidden\">\n      <label id=\"paidFeeCheckLabel\"><input type=\"checkbox\" id=\"paidFeeToggle\" checked> <span id=\"paidFeeLabel\">Cobrar taxa de falta neste atendimento</span></label>\n      <div class=\"sub\" id=\"paidFeeNote\"></div>\n    </div>\n    <label>Valor que ele pagou (R$)\n      <input id=\"paidValue\" inputmode=\"decimal\" autocomplete=\"off\" placeholder=\"Ex.: 40 ou 40,50\">\n    </label>\n    <div class=\"msg\" id=\"paidMsg\"></div>\n    <div class=\"actions\">\n      <button class=\"btn yes\" id=\"paidConfirm\">✓ Confirmar valor</button>\n      <button class=\"btn ghost\" id=\"paidCancel\">← Voltar</button>\n    </div>\n  </div>\n</div>\n\n<div id=\"manualModal\" class=\"modal-bg hidden\">\n  <div class=\"modal\">\n    <h3>✂️ Lançar corte</h3>\n    <p class=\"hint\">Pra cada corte que você fizer sem agendamento. Entra na hora no financeiro do mês.</p>\n    <div class=\"form\">\n      <label>Serviço<select id=\"manualService\"></select></label>\n      <label>Ou descreva (opcional)<input class=\"txt\" id=\"manualDesc\" placeholder=\"Ex.: Corte + barba do Marcos\"></label>\n      <label>Nome do cliente (opcional)<input class=\"txt\" id=\"manualName\" placeholder=\"Ex.: Marcos\"></label>\n      <label>Valor recebido (R$)<input id=\"manualValue\" inputmode=\"decimal\" autocomplete=\"off\" placeholder=\"Ex.: 40 ou 40,50\"></label>\n      <label>Data<input class=\"txt\" type=\"date\" id=\"manualDate\"></label>\n    </div>\n    <div class=\"msg\" id=\"manualMsg\"></div>\n    <div class=\"actions\">\n      <button class=\"btn yes\" id=\"manualConfirm\">✓ Lançar corte</button>\n      <button class=\"btn ghost\" id=\"manualCancel\">← Voltar</button>\n    </div>\n  </div>\n</div>\n\n<div id=\"expenseModal\" class=\"modal-bg hidden\">\n  <div class=\"modal\">\n    <h3>➖ Lançar despesa</h3>\n    <p class=\"hint\">Produto, lâmina, luz... No fim do mês o lucro é o recebido menos as despesas.</p>\n    <div class=\"form\">\n      <label>O que foi?<input class=\"txt\" id=\"expenseDesc\" placeholder=\"Ex.: Produto\"></label>\n      <label>Valor (R$)<input id=\"expenseValue\" inputmode=\"decimal\" autocomplete=\"off\" placeholder=\"Ex.: 300 ou 49,90\"></label>\n      <label>Data<input class=\"txt\" type=\"date\" id=\"expenseDate\"></label>\n    </div>\n    <div class=\"msg\" id=\"expenseMsg\"></div>\n    <div class=\"actions\">\n      <button class=\"btn no\" id=\"expenseConfirm\">➖ Lançar despesa</button>\n      <button class=\"btn ghost\" id=\"expenseCancel\">← Voltar</button>\n    </div>\n  </div>\n</div>\n\n<script>\nconst $ = id => document.getElementById(id);\nconst money = v => 'R$ ' + Number(v).toFixed(2).replace('.', ',');\nlet data = null, selService = null, selDate = null, selTime = null;\nlet apptById = {}, paidApptId = null, paidFeeAmount = 0;\nconst paidOf = a => (a.paidPrice === undefined || a.paidPrice === null ? Number(a.price) || 0 : Number(a.paidPrice) || 0);\nfunction parsePaidValue(v) {\n  let s = String(v ?? '').trim().replace(/R\\$/gi, '').replace(/\\s/g, '');\n  if (!s) return null;\n  if (s.includes(',') && s.includes('.')) s = s.replace(/\\./g, '').replace(',', '.');\n  else if (s.includes(',')) s = s.replace(',', '.');\n  if (!/^\\d+(\\.\\d{1,2})?$/.test(s)) return null;\n  const n = Number(s);\n  if (!isFinite(n) || n < 0 || n > 100000) return null;\n  return Math.round(n * 100) / 100;\n}\nconst DAYS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];\n\nfunction showMsg(el, text, ok) { el.textContent = text; el.className = 'msg ' + (ok ? 'ok' : 'err'); }\nasync function api(path, opts) {\n  const r = await fetch(path, { headers: { 'Content-Type': 'application/json' }, ...opts });\n  const j = await r.json().catch(() => ({}));\n  if (!r.ok) throw new Error(j.error || 'Erro, tente de novo.');\n  return j;\n}\n\nasync function load() {\n  data = await api('/api/public');\n  const s = data.settings;\n  $('hours').textContent = 'Aberto ' + s.openDays.map(d => DAYS[d]).join(', ') + ' · das ' +\n    String(s.openHour).padStart(2, '0') + ':00 às ' + String(s.closeHour).padStart(2, '0') + ':00';\n  const fee = s.noShowFee === undefined ? 5 : Number(s.noShowFee) || 0;\n  $('feeNotice').classList.toggle('hidden', !(fee > 0));\n  if (fee > 0) $('feeNoticeText').textContent =\n    'Em caso de não comparecimento no horário marcado, no seu próximo corte será cobrada uma taxa de ' + money(fee) + '.';\n  const groups = {};\n  data.services.forEach(sv => (groups[sv.group] = groups[sv.group] || []).push(sv));\n  $('services').innerHTML = Object.entries(groups).map(([g, list]) =>\n    '<h2>' + g + '</h2><div class=\"card\">' + list.map(sv =>\n      `<div class=\"svc\" data-id=\"${sv.id}\"><span>${sv.name}</span><span class=\"price\">${sv.priceNote ? '<span class=\"note\">' + sv.priceNote + ' </span>' : ''}${money(sv.price)}</span></div>`\n    ).join('') + '</div>').join('');\n  document.querySelectorAll('.svc').forEach(el => el.onclick = () => {\n    document.querySelectorAll('.svc').forEach(x => x.classList.remove('sel'));\n    el.classList.add('sel'); selService = el.dataset.id;\n  });\n  const daysEl = $('days'); daysEl.innerHTML = '';\n  for (let i = 0; i < 14; i++) {\n    const d = new Date(); d.setDate(d.getDate() + i);\n    if (!s.openDays.includes(d.getDay())) continue;\n    const iso = d.toISOString().slice(0, 10);\n    const b = document.createElement('button');\n    b.className = 'day'; b.innerHTML = `<small>${i === 0 ? 'hoje' : DAYS[d.getDay()]}</small>${d.getDate()}/${d.getMonth() + 1}`;\n    b.onclick = () => { document.querySelectorAll('.day').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); selDate = iso; selTime = null; loadSlots(); };\n    daysEl.appendChild(b);\n    if (!selDate) b.click();\n  }\n}\nasync function loadSlots() {\n  const { slots } = await api('/api/slots?date=' + selDate);\n  $('slots').innerHTML = slots.length ? '' : '<p style=\"color:#b8ab84\">Fechado nesse dia.</p>';\n  slots.forEach(sl => {\n    const b = document.createElement('button');\n    b.className = 'slot' + (sl.available ? '' : ' off');\n    b.textContent = sl.time;\n    if (sl.available) b.onclick = () => { document.querySelectorAll('.slot').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); selTime = sl.time; };\n    $('slots').appendChild(b);\n  });\n}\n$('confirm').onclick = async () => {\n  try {\n    if (!selService) throw new Error('Escolha um serviço primeiro.');\n    if (!selDate || !selTime) throw new Error('Escolha o dia e o horário.');\n    const r = await api('/api/book', { method: 'POST', body: JSON.stringify({\n      serviceId: selService, date: selDate, time: selTime, name: $('name').value, whatsapp: $('whatsapp').value }) });\n    const a = r.appointment;\n    const [y, m, d] = a.date.split('-');\n    showMsg($('msg'), `Horário reservado! ${a.serviceName} — ${d}/${m} às ${a.time} (${money(a.price)}). Te esperamos, ${a.name.split(' ')[0]}!` +\n      (r.pendingFee > 0 ? ` ⚠️ Você tem uma taxa de falta de ${money(r.pendingFee)} que será cobrada neste atendimento.` : ''), true);\n    if (r.barberWhatsapp) {\n      const txt = encodeURIComponent(`Novo agendamento na Barbearia Ramos: ${a.name} — ${a.serviceName} dia ${d}/${m} às ${a.time}. WhatsApp do cliente: ${a.whatsapp}`);\n      $('notify').href = 'https://wa.me/55' + r.barberWhatsapp.replace(/^55/, '') + '?text=' + txt;\n      $('notify').classList.remove('hidden');\n    }\n    selTime = null; loadSlots();\n  } catch (e) { showMsg($('msg'), e.message, false); }\n};\n\n// ----- barbeiro -----\n$('openBarber').onclick = () => {\n  $('booking').classList.add('hidden'); $('barber').classList.remove('hidden');\n  $('loginHint').textContent = data.hasPassword\n    ? 'Digite a senha do painel pra ver a agenda.'\n    : 'Primeiro acesso: crie a senha do painel. Guarde bem — é ela que protege a agenda.';\n  $('loginBtn').textContent = data.hasPassword ? 'Entrar' : 'Criar senha e entrar';\n  tryOpenPanel();\n};\n$('backBtn').onclick = () => { $('barber').classList.add('hidden'); $('booking').classList.remove('hidden'); load(); };\n$('loginBtn').onclick = async () => {\n  try {\n    await api(data.hasPassword ? '/api/barber/login' : '/api/barber/setup',\n      { method: 'POST', body: JSON.stringify({ password: $('password').value }) });\n    data.hasPassword = true; tryOpenPanel();\n  } catch (e) { showMsg($('bmsg'), e.message, false); }\n};\nasync function tryOpenPanel() {\n  try {\n    $('agendaDate').value = $('agendaDate').value || new Date().toISOString().slice(0, 10);\n    await loadAgenda();\n    await loadFinance();\n    $('loginBox').classList.add('hidden'); $('panel').classList.remove('hidden');\n    fillCfg();\n  } catch { /* ainda não logado */ }\n}\nconst STATUS_LABEL = {\n  agendado: '<span class=\"status-wait\">⏳ Aguardando o cliente</span>',\n  concluido: '<span class=\"status-ok\">✓ Cliente apareceu — recebido</span>',\n  faltou: '<span class=\"status-no\">✗ Cliente não apareceu</span>',\n  cancelado: '<span class=\"status-no\">Cancelado</span>',\n};\nfunction statusLabel(a) {\n  if (a.status === 'concluido') {\n    const paid = paidOf(a), booked = Number(a.price) || 0;\n    return '<span class=\"status-ok\">✓ ' + (a.manual ? 'Corte lançado manualmente' : 'Cliente apareceu') + ' — pagou ' + money(paid) + '</span>' +\n      (a.noShowFeeCharged > 0 ? '<div class=\"sub\">inclui taxa de falta ' + money(a.noShowFeeCharged) + '</div>' : '') +\n      (paid !== booked ? '<div class=\"sub\">agendado ' + money(booked) + '</div>' : '');\n  }\n  return STATUS_LABEL[a.status] || a.status;\n}\nasync function loadAgenda() {\n  const r = await api('/api/barber/agenda?date=' + $('agendaDate').value);\n  r.appointments.forEach(a => { apptById[a.id] = a; });\n  $('newBadge').textContent = r.newCount + ' novo(s)';\n  $('newBadge').classList.toggle('hidden', !r.newCount);\n  $('agenda').innerHTML = r.appointments.length ? r.appointments.map(a => `\n    <div class=\"appt\"><div class=\"row\"><span class=\"time\">${a.manual ? '✂️ Avulso' : a.time}</span><span>${a.serviceName} · ${money(a.price)}</span></div>\n    <div class=\"sub\">${a.name}${a.whatsapp ? ' · ' + a.whatsapp : ''}${a.manual ? ' <span class=\"tag\">manual</span>' : ''}</div>\n    ${a.status === 'agendado' && a.pendingFee > 0 ? '<div class=\"fee-badge\">⚠️ Taxa de falta pendente: ' + money(a.pendingFee) + '</div>' : ''}\n    <div class=\"sub\">${statusLabel(a)}</div>\n    ${a.status === 'agendado' ? `<div class=\"actions\">\n      <button class=\"btn yes\" onclick=\"openPaidModal('${a.id}')\">✓ Cliente apareceu</button>\n      <button class=\"btn no\" onclick=\"setStatus('${a.id}','faltou')\">✗ Não apareceu</button>\n      <a class=\"btn ghost\" target=\"_blank\" rel=\"noopener\" href=\"https://wa.me/55${a.whatsapp.replace(/^55/, '')}?text=${encodeURIComponent('Olá ' + a.name.split(' ')[0] + '! Confirmando seu horário na Barbearia Ramos: ' + a.serviceName + ' às ' + a.time + '.')}\">WhatsApp</a>\n      <button class=\"btn ghost\" onclick=\"setStatus('${a.id}','cancelado')\">Cancelar horário</button>\n    </div>` : a.manual ? `<div class=\"actions\">\n      <button class=\"btn ghost\" onclick=\"openPaidModal('${a.id}')\">✏️ Editar valor</button>\n      <button class=\"btn no\" onclick=\"deleteManual('${a.id}')\">🗑 Excluir lançamento</button>\n    </div>` : `<div class=\"actions\">\n      ${a.status === 'concluido' ? `<button class=\"btn ghost\" onclick=\"openPaidModal('${a.id}')\">✏️ Editar valor</button>` : ''}\n      <button class=\"btn ghost\" onclick=\"setStatus('${a.id}','agendado')\">↩ Desfazer</button>\n      <a class=\"btn ghost\" target=\"_blank\" rel=\"noopener\" href=\"https://wa.me/55${a.whatsapp.replace(/^55/, '')}\">WhatsApp</a>\n    </div>`}\n    </div>`).join('')\n    : '<p style=\"padding:14px 2px;color:#b8ab84\">Nenhum agendamento nesse dia.</p>';\n}\nwindow.setStatus = async (id, status) => {\n  try {\n    const r = await api('/api/barber/status', { method: 'POST', body: JSON.stringify({ id, status }) });\n    await loadAgenda();\n    await loadFinance();\n    if (status === 'faltou' && r.noShowFeeAdded > 0) {\n      showMsg($('bmsg'), '✗ Cliente não apareceu. Taxa de falta de ' + money(r.noShowFeeAdded) +\n        ' ficou pendente e será cobrada no próximo corte dele.', true);\n      $('bmsg').scrollIntoView({ behavior: 'smooth', block: 'center' });\n    }\n  } catch (e) { showMsg($('bmsg'), e.message, false); }\n};\nwindow.openPaidModal = id => {\n  const a = apptById[id];\n  if (!a) return;\n  paidApptId = id;\n  $('paidTitle').textContent = a.status === 'concluido' ? 'Editar valor recebido' : 'Confirmar valor recebido';\n  $('paidWho').textContent = a.name + ' · ' + a.serviceName + (a.manual ? ' (lançamento manual)' : ' às ' + a.time) + ' — valor ' + money(a.price);\n  // taxa de falta pendente: valor já vem com a taxa somada, barbeiro pode desmarcar\n  paidFeeAmount = (a.status === 'agendado' && a.pendingFee > 0) ? Number(a.pendingFee) : 0;\n  const charged = Number(a.noShowFeeCharged) || 0;\n  $('paidFeeRow').classList.toggle('hidden', !paidFeeAmount && !charged);\n  $('paidFeeCheckLabel').classList.toggle('hidden', !paidFeeAmount);\n  if (paidFeeAmount) {\n    $('paidFeeToggle').checked = true;\n    $('paidFeeLabel').textContent = 'Cobrar taxa de falta (' + money(paidFeeAmount) + ') neste atendimento';\n    $('paidFeeNote').textContent = 'Valor já inclui a taxa: ' + money(a.price) + ' + ' + money(paidFeeAmount) +\n      '. Desmarque se não for cobrar agora — a taxa continua pendente pro próximo corte.';\n    $('paidValue').value = ((Number(a.price) || 0) + paidFeeAmount).toFixed(2).replace('.', ',');\n  } else {\n    if (charged) $('paidFeeNote').textContent = 'Inclui taxa de falta de ' + money(charged) + ' já cobrada neste atendimento.';\n    $('paidValue').value = paidOf(a).toFixed(2).replace('.', ',');\n  }\n  $('paidMsg').className = 'msg'; $('paidMsg').textContent = '';\n  $('paidModal').classList.remove('hidden');\n  setTimeout(() => { $('paidValue').focus(); $('paidValue').select(); }, 50);\n};\nfunction closePaidModal() { $('paidModal').classList.add('hidden'); paidApptId = null; paidFeeAmount = 0; }\n$('paidFeeToggle').onchange = () => {\n  if (!paidFeeAmount) return;\n  const cur = parsePaidValue($('paidValue').value);\n  if (cur === null) return;\n  const next = Math.max(0, Math.round((cur + ($('paidFeeToggle').checked ? paidFeeAmount : -paidFeeAmount)) * 100) / 100);\n  $('paidValue').value = next.toFixed(2).replace('.', ',');\n};\n$('paidCancel').onclick = closePaidModal;\n$('paidModal').onclick = e => { if (e.target === $('paidModal')) closePaidModal(); };\n$('paidConfirm').onclick = async () => {\n  const value = parsePaidValue($('paidValue').value);\n  if (value === null) {\n    showMsg($('paidMsg'), 'Valor inválido. Digite só o valor que ele pagou, ex.: 40 ou 40,50.', false);\n    return;\n  }\n  if (value === 0 && !confirm('Valor R$ 0,00 — foi cortesia mesmo? Ele entra no financeiro como R$ 0.')) return;\n  try {\n    const r = await api('/api/barber/status', { method: 'POST',\n      body: JSON.stringify({ id: paidApptId, status: 'concluido', paidValue: $('paidValue').value,\n        chargeNoShowFee: paidFeeAmount > 0 ? $('paidFeeToggle').checked : undefined }) });\n    if (r.appointment) apptById[r.appointment.id] = r.appointment;\n    closePaidModal();\n    await loadAgenda();\n    await loadFinance();\n    showMsg($('bmsg'), '✓ Recebido confirmado: ' + money(value) +\n      (r.noShowFeeCharged > 0 ? ' (inclui taxa de falta ' + money(r.noShowFeeCharged) + ')' : '') +\n      '. Já entrou no financeiro.', true);\n    $('bmsg').scrollIntoView({ behavior: 'smooth', block: 'center' });\n  } catch (e) { showMsg($('paidMsg'), e.message, false); }\n};\nasync function loadFinance() {\n  const month = $('finMonth').value;\n  const r = await api('/api/barber/finance' + (month ? '?month=' + month : ''));\n  if (!$('finMonth').value) $('finMonth').value = r.month;\n  const box = (label, value, wide) =>\n    `<div class=\"fin-box${wide ? ' wide' : ''}\"><small>${label}</small><strong>${value}</strong></div>`;\n  const profit = r.monthProfit === undefined ? r.monthTotal - (r.monthExpensesTotal || 0) : r.monthProfit;\n  $('finGrid').innerHTML =\n    box('Recebido no mês', money(r.monthTotal), true) +\n    `<div class=\"fin-box wide profit${profit < 0 ? ' loss' : ''}\"><small>Lucro no mês (recebido − despesas)</small><strong>${money(profit)}</strong></div>` +\n    box('Despesas no mês', money(r.monthExpensesTotal || 0)) +\n    box('Clientes no mês', r.monthClients) +\n    box('Recebido hoje', money(r.todayTotal)) +\n    box('Recebido na semana', money(r.weekTotal)) +\n    box('Não apareceram no mês', r.monthNoShows) +\n    (r.pendingFeesTotal > 0 ? box('⚠️ Taxas de falta pendentes', money(r.pendingFeesTotal)) : '');\n  r.history.forEach(a => { apptById[a.id] = a; });\n  $('finHistory').innerHTML = r.history.length ? r.history.map(a => {\n    const [y, m, d] = a.date.split('-');\n    const paid = paidOf(a), booked = Number(a.price) || 0;\n    const diff = paid !== booked ? `<div class=\"sub\">pagou ${money(paid)} · agendado ${money(booked)}</div>` : '';\n    const feeNote = a.noShowFeeCharged > 0 ? `<div class=\"sub\">inclui taxa de falta ${money(a.noShowFeeCharged)}</div>` : '';\n    return `<div class=\"hist\"><div>${a.name}${a.manual ? ' <span class=\"tag\">manual</span>' : ''}<div class=\"sub\">${d}/${m}${a.manual ? ' · avulso' : ' às ' + a.time} · ${a.serviceName}</div>${feeNote}${diff}</div>` +\n      `<div class=\"right\"><span class=\"val\">+ ${money(paid)}</span>` +\n      `<button class=\"btn ghost small\" onclick=\"openPaidModal('${a.id}')\">✏️ Editar valor</button>` +\n      (a.manual ? `<button class=\"btn no small\" onclick=\"deleteManual('${a.id}')\">🗑 Excluir</button>` : '') + `</div></div>`;\n  }).join('') : '<p style=\"padding:14px 2px;color:#b8ab84\">Nenhum cliente marcado como “apareceu” nesse mês ainda.</p>';\n  const exps = r.expenses || [];\n  $('finExpenses').innerHTML = exps.length ? exps.map(e => {\n    const [y, m, d] = e.date.split('-');\n    return `<div class=\"hist\"><div>${e.description}<div class=\"sub\">${d}/${m}/${y}</div></div>` +\n      `<div class=\"right\"><span class=\"val neg\">− ${money(e.value)}</span>` +\n      `<button class=\"btn no small\" onclick=\"deleteExpense('${e.id}')\">🗑 Excluir</button></div></div>`;\n  }).join('') : '<p style=\"padding:14px 2px;color:#b8ab84\">Nenhuma despesa lançada nesse mês.</p>';\n}\nconst todayLocal = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());\nfunction fillManualServices() {\n  $('manualService').innerHTML = data.services.map(sv =>\n    `<option value=\"${sv.id}\">${sv.name} — ${money(sv.price)}</option>`).join('');\n  syncManualValue();\n}\nfunction syncManualValue() {\n  const sv = data.services.find(s => s.id === $('manualService').value);\n  if (sv) $('manualValue').value = Number(sv.price).toFixed(2).replace('.', ',');\n}\n$('manualService').onchange = syncManualValue;\n$('openManual').onclick = () => {\n  fillManualServices();\n  $('manualDesc').value = ''; $('manualName').value = '';\n  $('manualDate').value = todayLocal();\n  $('manualMsg').className = 'msg'; $('manualMsg').textContent = '';\n  $('manualModal').classList.remove('hidden');\n};\n$('manualCancel').onclick = () => $('manualModal').classList.add('hidden');\n$('manualModal').onclick = e => { if (e.target === $('manualModal')) $('manualModal').classList.add('hidden'); };\n$('manualConfirm').onclick = async () => {\n  const value = parsePaidValue($('manualValue').value);\n  if (value === null) { showMsg($('manualMsg'), 'Valor inválido. Digite só o valor recebido, ex.: 40 ou 40,50.', false); return; }\n  if (value === 0 && !confirm('Valor R$ 0,00 — foi cortesia mesmo? Conta o cliente, mas não soma no caixa.')) return;\n  try {\n    const r = await api('/api/barber/manual', { method: 'POST', body: JSON.stringify({\n      serviceId: $('manualService').value, description: $('manualDesc').value,\n      name: $('manualName').value, value: $('manualValue').value, date: $('manualDate').value }) });\n    $('manualModal').classList.add('hidden');\n    if (r.appointment && r.appointment.date) $('finMonth').value = r.appointment.date.slice(0, 7);\n    await loadAgenda(); await loadFinance();\n    showMsg($('bmsg'), '✂️ Corte lançado: ' + money(value) + '. Já entrou no financeiro do mês.', true);\n    $('bmsg').scrollIntoView({ behavior: 'smooth', block: 'center' });\n  } catch (e) { showMsg($('manualMsg'), e.message, false); }\n};\nwindow.deleteManual = async id => {\n  if (!confirm('Excluir esse lançamento manual? Ele sai do financeiro do mês.')) return;\n  try {\n    await api('/api/barber/manual/delete', { method: 'POST', body: JSON.stringify({ id }) });\n    await loadAgenda(); await loadFinance();\n    showMsg($('bmsg'), 'Lançamento excluído.', true);\n  } catch (e) { showMsg($('bmsg'), e.message, false); }\n};\n$('openExpense').onclick = () => {\n  $('expenseDesc').value = ''; $('expenseValue').value = '';\n  $('expenseDate').value = todayLocal();\n  $('expenseMsg').className = 'msg'; $('expenseMsg').textContent = '';\n  $('expenseModal').classList.remove('hidden');\n  setTimeout(() => $('expenseDesc').focus(), 50);\n};\n$('expenseCancel').onclick = () => $('expenseModal').classList.add('hidden');\n$('expenseModal').onclick = e => { if (e.target === $('expenseModal')) $('expenseModal').classList.add('hidden'); };\n$('expenseConfirm').onclick = async () => {\n  const value = parsePaidValue($('expenseValue').value);\n  if (!$('expenseDesc').value.trim()) { showMsg($('expenseMsg'), 'Escreva o que foi a despesa, ex.: Produto.', false); return; }\n  if (value === null || value <= 0) { showMsg($('expenseMsg'), 'Valor inválido. Digite só o valor da despesa, ex.: 300 ou 49,90.', false); return; }\n  try {\n    const r = await api('/api/barber/expense', { method: 'POST', body: JSON.stringify({\n      description: $('expenseDesc').value, value: $('expenseValue').value, date: $('expenseDate').value }) });\n    $('expenseModal').classList.add('hidden');\n    if (r.expense && r.expense.date) $('finMonth').value = r.expense.date.slice(0, 7);\n    await loadFinance();\n    showMsg($('bmsg'), '➖ Despesa lançada: ' + money(value) + '. O lucro do mês já recalculou.', true);\n    $('bmsg').scrollIntoView({ behavior: 'smooth', block: 'center' });\n  } catch (e) { showMsg($('expenseMsg'), e.message, false); }\n};\nwindow.deleteExpense = async id => {\n  if (!confirm('Excluir essa despesa? O lucro do mês recalcula na hora.')) return;\n  try {\n    await api('/api/barber/expense/delete', { method: 'POST', body: JSON.stringify({ id }) });\n    await loadFinance();\n    showMsg($('bmsg'), 'Despesa excluída. Lucro recalculado.', true);\n  } catch (e) { showMsg($('bmsg'), e.message, false); }\n};\n$('finMonth').onchange = () => loadFinance().catch(e => showMsg($('bmsg'), e.message, false));\n$('agendaDate').onchange = loadAgenda;\nfunction fillCfg() {\n  const s = data.settings;\n  $('cfgWhatsapp').value = s.barberWhatsapp; $('cfgOpen').value = s.openHour;\n  $('cfgClose').value = s.closeHour; $('cfgDays').value = s.openDays.join(',');\n  $('cfgNoShowFee').value = (s.noShowFee === undefined ? 5 : Number(s.noShowFee) || 0).toFixed(2).replace('.', ',');\n  $('cfgServices').innerHTML = data.services.map((sv, i) =>\n    `<div class=\"svc-edit\"><input data-i=\"${i}\" class=\"sv-name\" value=\"${sv.name}\"><input data-i=\"${i}\" class=\"sv-price\" type=\"number\" step=\"0.01\" value=\"${sv.price}\"></div>`).join('');\n}\n$('saveCfg').onclick = async () => {\n  try {\n    const services = data.services.map((sv, i) => ({ ...sv,\n      name: document.querySelector(`.sv-name[data-i=\"${i}\"]`).value,\n      price: Number(document.querySelector(`.sv-price[data-i=\"${i}\"]`).value) }));\n    const r = await api('/api/barber/settings', { method: 'POST', body: JSON.stringify({\n      settings: { barberWhatsapp: $('cfgWhatsapp').value, openHour: $('cfgOpen').value,\n        closeHour: $('cfgClose').value, openDays: $('cfgDays').value.split(',').map(x => Number(x.trim())),\n        noShowFee: $('cfgNoShowFee').value },\n      services }) });\n    data.settings = r.settings; data.services = r.services;\n    showMsg($('bmsg'), 'Configurações salvas!', true);\n  } catch (e) { showMsg($('bmsg'), e.message, false); }\n};\n$('savePw').onclick = async () => {\n  try {\n    await api('/api/barber/password', { method: 'POST', body: JSON.stringify({ current: $('pwCurrent').value, next: $('pwNext').value }) });\n    showMsg($('bmsg'), 'Senha trocada!', true);\n  } catch (e) { showMsg($('bmsg'), e.message, false); }\n};\nload().catch(e => showMsg($('msg'), 'Erro ao carregar: ' + e.message, false));\n</script>\n</body>\n</html>\n";

const LOGO_JPG = Buffer.from(
  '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', 'base64');

const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(process.env.DATA_DIR || path.join(__dirname, 'data'), 'db.json');
const TURSO_URL = (process.env.TURSO_DATABASE_URL || '').trim().replace(/^libsql:\/\//, 'https://').replace(/\/$/, '');
const TURSO_TOKEN = (process.env.TURSO_AUTH_TOKEN || '').trim();

const DEFAULT_SERVICES = [
  { id: 'corte', name: 'Corte', price: 40, group: 'Serviços' },
  { id: 'barba', name: 'Barba', price: 25, group: 'Serviços' },
  { id: 'sobrancelha', name: 'Sobrancelha', price: 5, group: 'Serviços' },
  { id: 'luzes', name: 'Luzes', price: 100, group: 'Serviços' },
  { id: 'platinado', name: 'Platinado', price: 120, priceNote: 'a partir de', group: 'Serviços' },
  { id: 'alisamento', name: 'Alisamento', price: 40, group: 'Serviços' },
  { id: 'pigmentacao', name: 'Pigmentação', price: 25, group: 'Serviços' },
  { id: 'corte-barba', name: 'Corte + Barba', price: 55, group: 'Combos especiais' },
  { id: 'corte-barba-pigmentada', name: 'Corte + Barba Pigmentada', price: 80, group: 'Combos especiais' },
  { id: 'corte-pigmentacao', name: 'Corte + Pigmentação', price: 60, group: 'Combos especiais' },
  { id: 'corte-alisamento', name: 'Corte + Alisamento', price: 70, group: 'Combos especiais' },
  { id: 'corte-luzes', name: 'Corte + Luzes', price: 130, group: 'Combos especiais' },
  { id: 'corte-sobrancelha-bigode', name: 'Corte + Sobrancelha + Bigode', price: 50, group: 'Combos especiais' },
];
const DEFAULT_SETTINGS = { openDays: [1, 2, 3, 4, 5, 6], openHour: 9, closeHour: 19, slotMinutes: 30, barberWhatsapp: '', noShowFee: 5 };

function defaultState() {
  return { services: DEFAULT_SERVICES, settings: { ...DEFAULT_SETTINGS }, appointments: [], expenses: [], pendingFees: [], passwordHash: null };
}

// ---------- armazenamento ----------
async function tursoExec(sql, args = []) {
  const res = await fetch(TURSO_URL + '/v2/pipeline', {
    method: 'POST',
    signal: AbortSignal.timeout(10000),
    headers: { Authorization: 'Bearer ' + TURSO_TOKEN, 'Content-Type': 'application/json' },
    body: JSON.stringify({ requests: [
      { type: 'execute', stmt: { sql, args: args.map(a => ({ type: 'text', value: String(a) })) } },
      { type: 'close' },
    ] }),
  });
  if (!res.ok) {
    const detail = (await res.text().catch(() => '')).slice(0, 200);
    console.error('Turso HTTP ' + res.status + ': ' + detail);
    throw new Error('Turso HTTP ' + res.status);
  }
  const data = await res.json();
  const r = data.results && data.results[0];
  if (!r || r.type === 'error') throw new Error('Turso: ' + JSON.stringify(r && r.error));
  return r.response.result;
}
let tursoReady = false;
async function loadState() {
  if (TURSO_URL && TURSO_TOKEN) {
    try {
      if (!tursoReady) { await tursoExec('CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT)'); tursoReady = true; }
      const r = await tursoExec("SELECT v FROM kv WHERE k = 'state'");
      if (r.rows && r.rows.length) return JSON.parse(r.rows[0][0].value);
      return defaultState();
    } catch (e) {
      tursoReady = false; // tenta de novo na proxima chamada; erro sobe e vira 500, sem derrubar o site
      throw e;
    }
  }
  try { return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')); } catch { return defaultState(); }
}
async function saveState(state) {
  const json = JSON.stringify(state);
  if (TURSO_URL && TURSO_TOKEN) {
    await tursoExec("INSERT INTO kv (k, v) VALUES ('state', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v", [json]);
    return;
  }
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFileSync(DATA_FILE, json);
}

// fila simples: uma operação por vez (evita dois agendamentos no mesmo horário)
let queue = Promise.resolve();
function withState(fn) {
  const run = queue.then(async () => {
    const state = normalizeState(await loadState());
    const out = await fn(state);
    if (out && out.save) await saveState(state);
    return out;
  });
  queue = run.catch(() => {});
  return run;
}

// ---------- senha / sessão ----------
function hashPassword(pw) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(pw, salt, 64).toString('hex');
  return salt + ':' + hash;
}
function checkPassword(pw, stored) {
  if (!stored) return false;
  const [salt, hash] = stored.split(':');
  const test = crypto.scryptSync(pw, salt, 64);
  return crypto.timingSafeEqual(test, Buffer.from(hash, 'hex'));
}
function sessionToken(state) {
  const secret = process.env.SESSION_SECRET || state.passwordHash || 'sem-senha';
  return crypto.createHmac('sha256', secret).update('barbeiro').digest('hex');
}
function isBarber(req, state) {
  const cookie = req.headers.cookie || '';
  const m = cookie.match(/sessao=([a-f0-9]+)/);
  return !!m && !!state.passwordHash && m[1] === sessionToken(state);
}
const loginTries = new Map();

// ---------- horários ----------
function slotsFor(state, dateStr) {
  const { openDays, openHour, closeHour, slotMinutes } = state.settings;
  const d = new Date(dateStr + 'T12:00:00');
  if (isNaN(d) || !openDays.includes(d.getDay())) return [];
  const booked = new Set(state.appointments.filter(a => a.date === dateStr && !a.manual && a.status !== 'cancelado').map(a => a.time));
  const slots = [];
  for (let mins = openHour * 60; mins + slotMinutes <= closeHour * 60; mins += slotMinutes) {
    const time = String(Math.floor(mins / 60)).padStart(2, '0') + ':' + String(mins % 60).padStart(2, '0');
    slots.push({ time, available: !booked.has(time) });
  }
  return slots;
}


// valor realmente pago (barbeiro pode editar: ex. agendou corte+luzes, fez só o corte)
function parsePaidValue(v) {
  if (typeof v === 'number') {
    if (!isFinite(v) || v < 0 || v > 100000) return null;
    return Math.round(v * 100) / 100;
  }
  let s = String(v ?? '').trim().replace(/R\$/gi, '').replace(/\s/g, '');
  if (!s) return null;
  if (s.includes(',') && s.includes('.')) s = s.replace(/\./g, '').replace(',', '.');
  else if (s.includes(',')) s = s.replace(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(s)) return null;
  const n = Number(s);
  if (!isFinite(n) || n < 0 || n > 100000) return null;
  return Math.round(n * 100) / 100;
}
const paidOf = a => (a.paidPrice === undefined || a.paidPrice === null ? Number(a.price) || 0 : Number(a.paidPrice) || 0);

// ---------- taxa de falta (não comparecimento) ----------
// estado antigo (sem os campos novos) continua funcionando
function normalizeState(state) {
  state.settings = { ...DEFAULT_SETTINGS, ...(state.settings || {}) };
  if (!Array.isArray(state.appointments)) state.appointments = [];
  if (!Array.isArray(state.expenses)) state.expenses = [];
  if (!Array.isArray(state.pendingFees)) state.pendingFees = [];
  if (!Array.isArray(state.services) || !state.services.length) state.services = DEFAULT_SERVICES;
  return state;
}
function whatsappKey(w) {
  let d = String(w || '').replace(/\D/g, '');
  if (d.startsWith('55') && d.length >= 12) d = d.slice(2);
  return d;
}
const noShowFeeOf = state => {
  const v = state.settings ? state.settings.noShowFee : undefined;
  return v === undefined || v === null ? 5 : Math.max(0, Number(v) || 0);
};
function pendingFeeTotal(state, whatsapp, excludeFeeId) {
  const key = whatsappKey(whatsapp);
  if (!key) return 0;
  const total = (state.pendingFees || [])
    .filter(f => f.whatsapp === key && f.id !== excludeFeeId)
    .reduce((t, f) => t + (Number(f.amount) || 0), 0);
  return Math.round(total * 100) / 100;
}
const decorateAppt = (state, a) => ({
  ...a,
  pendingFee: (a.status || 'agendado') === 'agendado' ? pendingFeeTotal(state, a.whatsapp) : 0,
});

// ---------- financeiro (só conta quem o barbeiro marcou "apareceu", pelo valor pago) ----------
function todaySP() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
}
function addDays(dateStr, n) {
  const d = new Date(dateStr + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
function financeFor(state, monthParam) {
  const today = todaySP();
  const month = /^\d{4}-\d{2}$/.test(monthParam || '') ? monthParam : today.slice(0, 7);
  // semana de segunda a domingo
  const dow = new Date(today + 'T12:00:00Z').getUTCDay();
  const weekStart = addDays(today, -((dow + 6) % 7));
  const weekEnd = addDays(weekStart, 6);
  const appts = state.appointments.map(a => ({ ...a, status: a.status || 'agendado', price: Number(a.price) || 0, paidPrice: paidOf(a) }));
  const attended = appts.filter(a => a.status === 'concluido');
  const sum = list => Math.round(list.reduce((t, a) => t + a.paidPrice, 0) * 100) / 100;
  const inMonth = a => a.date && a.date.slice(0, 7) === month;
  const monthAttended = attended.filter(inMonth)
    .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  const expenses = (Array.isArray(state.expenses) ? state.expenses : [])
    .map(e => ({ ...e, value: Math.round((Number(e.value) || 0) * 100) / 100 }));
  const monthExpenses = expenses.filter(e => e.date && e.date.slice(0, 7) === month)
    .sort((a, b) => (b.date + (b.createdAt || '')).localeCompare(a.date + (a.createdAt || '')));
  const monthExpensesTotal = Math.round(monthExpenses.reduce((t, e) => t + e.value, 0) * 100) / 100;
  const monthTotal = sum(monthAttended);
  const months = [...new Set([today.slice(0, 7),
    ...appts.map(a => (a.date || '').slice(0, 7)),
    ...expenses.map(e => (e.date || '').slice(0, 7))].filter(Boolean))].sort().reverse();
  return {
    month, months, today, weekStart, weekEnd,
    todayTotal: sum(attended.filter(a => a.date === today)),
    todayClients: attended.filter(a => a.date === today).length,
    weekTotal: sum(attended.filter(a => a.date >= weekStart && a.date <= weekEnd)),
    weekClients: attended.filter(a => a.date >= weekStart && a.date <= weekEnd).length,
    monthTotal,
    monthExpensesTotal,
    monthProfit: Math.round((monthTotal - monthExpensesTotal) * 100) / 100,
    expenses: monthExpenses,
    monthClients: monthAttended.length,
    monthManualClients: monthAttended.filter(a => a.manual).length,
    monthNoShows: appts.filter(a => a.status === 'faltou' && inMonth(a)).length,
    pendingFeesTotal: Math.round((state.pendingFees || []).reduce((t, f) => t + (Number(f.amount) || 0), 0) * 100) / 100,
    pendingFees: state.pendingFees || [],
    monthCancelled: appts.filter(a => a.status === 'cancelado' && inMonth(a)).length,
    history: monthAttended,
    noShows: appts.filter(a => a.status === 'faltou' && inMonth(a))
      .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time)),
  };
}

// ---------- HTTP ----------
function send(res, code, obj, headers = {}) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', ...headers });
  res.end(JSON.stringify(obj));
}
function readBody(req) {
  return new Promise(resolve => {
    let b = '';
    req.on('data', c => { b += c; if (b.length > 100000) req.destroy(); });
    req.on('end', () => { try { resolve(JSON.parse(b || '{}')); } catch { resolve({}); } });
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  const p = url.pathname;
  try {
    if (!p.startsWith('/api/')) {
      if (p === '/' || p === '/index.html') {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        return res.end(INDEX_HTML);
      }
      if (p === '/logo.jpg') {
        res.writeHead(200, { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=86400' });
        return res.end(LOGO_JPG);
      }
      res.writeHead(404); return res.end('Não encontrado');
    }

    if (p === '/api/public' && req.method === 'GET') {
      return await withState(state => send(res, 200, {
        services: state.services, settings: state.settings, hasPassword: !!state.passwordHash,
      }));
    }
    if (p === '/api/slots' && req.method === 'GET') {
      const date = url.searchParams.get('date') || '';
      return await withState(state => send(res, 200, { date, slots: slotsFor(state, date) }));
    }
    if (p === '/api/book' && req.method === 'POST') {
      const body = await readBody(req);
      return await withState(state => {
        const service = state.services.find(s => s.id === body.serviceId);
        const name = String(body.name || '').trim();
        const whatsapp = String(body.whatsapp || '').replace(/\D/g, '');
        if (!service) return send(res, 400, { error: 'Escolha um serviço.' });
        if (name.length < 2) return send(res, 400, { error: 'Coloque seu nome.' });
        if (whatsapp.length < 10) return send(res, 400, { error: 'Coloque seu WhatsApp com DDD.' });
        const slot = slotsFor(state, body.date).find(s => s.time === body.time);
        if (!slot) return send(res, 400, { error: 'Horário inválido ou barbearia fechada nesse dia.' });
        if (!slot.available) return send(res, 409, { error: 'Esse horário já foi reservado. Escolha outro.' });
        const pendingFee = pendingFeeTotal(state, whatsapp);
        const appt = {
          id: crypto.randomBytes(6).toString('hex'), serviceId: service.id, serviceName: service.name,
          price: service.price, date: body.date, time: body.time, name, whatsapp,
          status: 'agendado', seen: false, createdAt: new Date().toISOString(),
          acceptedNoShowFee: noShowFeeOf(state),
        };
        state.appointments.push(appt);
        send(res, 201, { ok: true, appointment: decorateAppt(state, appt), pendingFee,
          barberWhatsapp: state.settings.barberWhatsapp });
        return { save: true };
      });
    }

    // ----- área do barbeiro -----
    if (p === '/api/barber/setup' && req.method === 'POST') {
      const body = await readBody(req);
      return await withState(state => {
        if (state.passwordHash) return send(res, 409, { error: 'A senha já foi criada. Faça login.' });
        if (String(body.password || '').length < 4) return send(res, 400, { error: 'Senha muito curta (mínimo 4).' });
        state.passwordHash = hashPassword(body.password);
        send(res, 200, { ok: true }, { 'Set-Cookie': `sessao=${sessionToken(state)}; HttpOnly; Path=/; Max-Age=2592000; SameSite=Lax` });
        return { save: true };
      });
    }
    if (p === '/api/barber/login' && req.method === 'POST') {
      const body = await readBody(req);
      const ip = req.socket.remoteAddress || '?';
      const tries = loginTries.get(ip) || { n: 0, until: 0 };
      if (Date.now() < tries.until) return send(res, 429, { error: 'Muitas tentativas. Espere 5 minutos.' });
      return await withState(state => {
        if (!checkPassword(String(body.password || ''), state.passwordHash)) {
          tries.n++; if (tries.n >= 5) { tries.until = Date.now() + 5 * 60000; tries.n = 0; }
          loginTries.set(ip, tries);
          return send(res, 401, { error: 'Senha errada.' });
        }
        loginTries.delete(ip);
        send(res, 200, { ok: true }, { 'Set-Cookie': `sessao=${sessionToken(state)}; HttpOnly; Path=/; Max-Age=2592000; SameSite=Lax` });
      });
    }
    if (p.startsWith('/api/barber/')) {
      const body = req.method === 'POST' ? await readBody(req) : {};
      return await withState(state => {
        if (!isBarber(req, state)) return send(res, 401, { error: 'Faça login na área do barbeiro.' });
        if (p === '/api/barber/agenda') {
          const date = url.searchParams.get('date') || new Date().toISOString().slice(0, 10);
          const list = state.appointments.filter(a => a.date === date)
            .sort((a, b) => a.time.localeCompare(b.time)).map(a => decorateAppt(state, a));
          const newCount = state.appointments.filter(a => !a.seen && a.status === 'agendado').length;
          list.forEach(a => { a.seen = true; });
          send(res, 200, { date, appointments: list, newCount });
          return { save: true };
        }
        if (p === '/api/barber/finance') {
          return send(res, 200, financeFor(state, url.searchParams.get('month')));
        }
        if (p === '/api/barber/status') {
          const a = state.appointments.find(x => x.id === body.id);
          if (!a) return send(res, 404, { error: 'Agendamento não encontrado.' });
          // concluido = cliente apareceu (entra no financeiro); faltou = não apareceu (não entra)
          if (!['agendado', 'concluido', 'faltou', 'cancelado'].includes(body.status)) return send(res, 400, { error: 'Status inválido.' });
          if (a.manual && body.status !== 'concluido') return send(res, 400, { error: 'Lançamento manual só pode editar o valor ou excluir.' });
          if (body.status === 'agendado' && a.status === 'cancelado') {
            const taken = state.appointments.some(x => x.id !== a.id && x.date === a.date && x.time === a.time && x.status !== 'cancelado');
            if (taken) return send(res, 409, { error: 'Esse horário já foi ocupado por outro cliente, não dá pra desfazer o cancelamento.' });
          }
          const prevStatus = a.status || 'agendado';
          let noShowFeeAdded = 0, noShowFeeChargedNow = 0;
          if (body.status === 'concluido') {
            // taxa de falta pendente desse WhatsApp (sem contar a taxa deste próprio agendamento)
            const pending = (!a.manual && prevStatus !== 'concluido')
              ? pendingFeeTotal(state, a.whatsapp, a.noShowFeeId) : 0;
            const chargeFee = pending > 0 && body.chargeNoShowFee !== false;
            // confirmar/editar valor: sem paidValue, mantém o já confirmado ou o valor agendado (+ taxa, se cobrar)
            if (body.paidValue !== undefined && body.paidValue !== null && body.paidValue !== '') {
              const paid = parsePaidValue(body.paidValue);
              if (paid === null) return send(res, 400, { error: 'Valor inválido. Digite só o valor que ele pagou, ex.: 40 ou 40,50.' });
              a.paidPrice = paid;
            } else if (a.paidPrice === undefined || a.paidPrice === null) {
              a.paidPrice = Math.round(((Number(a.price) || 0) + (chargeFee ? pending : 0)) * 100) / 100;
            }
            if (pending > 0) {
              if (chargeFee) {
                const key = whatsappKey(a.whatsapp);
                state.pendingFees = state.pendingFees.filter(f => f.whatsapp !== key || f.id === a.noShowFeeId);
                a.noShowFeeCharged = pending;
                noShowFeeChargedNow = pending;
              } else {
                a.noShowFeeCharged = 0; // barbeiro desmarcou: taxa continua pendente
              }
            }
          }
          if (body.status === 'faltou' && prevStatus !== 'faltou' && !a.manual) {
            const fee = noShowFeeOf(state);
            const key = whatsappKey(a.whatsapp);
            if (fee > 0 && key) {
              const entry = {
                id: crypto.randomBytes(6).toString('hex'), whatsapp: key, amount: fee,
                appointmentId: a.id, name: a.name, date: a.date, createdAt: new Date().toISOString(),
              };
              state.pendingFees.push(entry);
              a.noShowFeeId = entry.id;
              a.noShowFeeAmount = fee;
              noShowFeeAdded = fee;
            }
          }
          if (prevStatus === 'faltou' && body.status !== 'faltou' && a.noShowFeeId) {
            // desfez o "não apareceu": a taxa que ele gerou sai da pendência
            state.pendingFees = state.pendingFees.filter(f => f.id !== a.noShowFeeId);
            delete a.noShowFeeId;
            delete a.noShowFeeAmount;
          }
          if (prevStatus === 'concluido' && body.status === 'agendado' && a.noShowFeeCharged > 0) {
            // desfez o "apareceu" que tinha cobrado a taxa: ela volta a ficar pendente
            state.pendingFees.push({
              id: crypto.randomBytes(6).toString('hex'), whatsapp: whatsappKey(a.whatsapp),
              amount: a.noShowFeeCharged, appointmentId: a.id, name: a.name, date: a.date,
              createdAt: new Date().toISOString(), restored: true,
            });
            delete a.noShowFeeCharged;
          }
          a.status = body.status;
          a.statusAt = new Date().toISOString();
          send(res, 200, { ok: true, appointment: decorateAppt(state, a), noShowFeeAdded,
            noShowFeeCharged: noShowFeeChargedNow, pendingFee: pendingFeeTotal(state, a.whatsapp),
            finance: financeFor(state, (a.date || '').slice(0, 7)) });
          return { save: true };
        }
        if (p === '/api/barber/manual') {
          const service = state.services.find(s => s.id === body.serviceId);
          const description = String(body.description || '').trim().slice(0, 80);
          if (!service && !description) return send(res, 400, { error: 'Escolha o serviço ou descreva o atendimento.' });
          const date = body.date || todaySP();
          if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(new Date(date + 'T12:00:00Z'))) {
            return send(res, 400, { error: 'Data inválida.' });
          }
          let value;
          if (body.value !== undefined && body.value !== null && body.value !== '') {
            value = parsePaidValue(body.value);
            if (value === null) return send(res, 400, { error: 'Valor inválido. Digite só o valor recebido, ex.: 40 ou 40,50.' });
          } else if (service) {
            value = Number(service.price) || 0;
          } else {
            return send(res, 400, { error: 'Digite o valor recebido, ex.: 40 ou 40,50.' });
          }
          const appt = {
            id: crypto.randomBytes(6).toString('hex'),
            serviceId: service ? service.id : 'manual',
            serviceName: description || service.name,
            price: service ? Number(service.price) || 0 : value,
            paidPrice: value, date, time: '',
            name: String(body.name || '').trim().slice(0, 60) || 'Cliente avulso',
            whatsapp: '', status: 'concluido', manual: true, seen: true,
            createdAt: new Date().toISOString(), statusAt: new Date().toISOString(),
          };
          state.appointments.push(appt);
          send(res, 201, { ok: true, appointment: appt, finance: financeFor(state, date.slice(0, 7)) });
          return { save: true };
        }
        if (p === '/api/barber/manual/delete') {
          const i = state.appointments.findIndex(x => x.id === body.id && x.manual);
          if (i < 0) return send(res, 404, { error: 'Lançamento manual não encontrado.' });
          const [removed] = state.appointments.splice(i, 1);
          send(res, 200, { ok: true, finance: financeFor(state, (removed.date || '').slice(0, 7)) });
          return { save: true };
        }
        if (p === '/api/barber/expense') {
          const description = String(body.description || '').trim().slice(0, 80);
          if (description.length < 2) return send(res, 400, { error: 'Escreva o que foi a despesa, ex.: Produto.' });
          const value = parsePaidValue(body.value);
          if (value === null || value <= 0) return send(res, 400, { error: 'Valor inválido. Digite só o valor da despesa, ex.: 300 ou 49,90.' });
          const date = body.date || todaySP();
          if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(new Date(date + 'T12:00:00Z'))) {
            return send(res, 400, { error: 'Data inválida.' });
          }
          if (!Array.isArray(state.expenses)) state.expenses = [];
          const expense = {
            id: crypto.randomBytes(6).toString('hex'), description, value, date,
            createdAt: new Date().toISOString(),
          };
          state.expenses.push(expense);
          send(res, 201, { ok: true, expense, finance: financeFor(state, date.slice(0, 7)) });
          return { save: true };
        }
        if (p === '/api/barber/expense/delete') {
          if (!Array.isArray(state.expenses)) state.expenses = [];
          const i = state.expenses.findIndex(x => x.id === body.id);
          if (i < 0) return send(res, 404, { error: 'Despesa não encontrada.' });
          const [removed] = state.expenses.splice(i, 1);
          send(res, 200, { ok: true, finance: financeFor(state, (removed.date || '').slice(0, 7)) });
          return { save: true };
        }
        if (p === '/api/barber/settings') {
          const s = body.settings || {};
          state.settings = {
            openDays: Array.isArray(s.openDays) ? s.openDays.filter(d => d >= 0 && d <= 6) : state.settings.openDays,
            openHour: Math.min(23, Math.max(0, Number(s.openHour) || 9)),
            closeHour: Math.min(24, Math.max(1, Number(s.closeHour) || 19)),
            slotMinutes: [15, 20, 30, 45, 60].includes(Number(s.slotMinutes)) ? Number(s.slotMinutes) : 30,
            barberWhatsapp: String(s.barberWhatsapp || '').replace(/\D/g, ''),
            noShowFee: s.noShowFee === undefined || s.noShowFee === null || s.noShowFee === ''
              ? noShowFeeOf(state)
              : (parsePaidValue(s.noShowFee) === null ? noShowFeeOf(state) : parsePaidValue(s.noShowFee)),
          };
          if (Array.isArray(body.services)) {
            state.services = body.services.map(sv => ({
              id: String(sv.id), name: String(sv.name).slice(0, 60),
              price: Math.max(0, Number(sv.price) || 0),
              priceNote: sv.priceNote ? String(sv.priceNote).slice(0, 20) : undefined,
              group: String(sv.group || 'Serviços').slice(0, 40),
            })).filter(sv => sv.name);
          }
          send(res, 200, { ok: true, settings: state.settings, services: state.services });
          return { save: true };
        }
        if (p === '/api/barber/password') {
          if (!checkPassword(String(body.current || ''), state.passwordHash)) return send(res, 401, { error: 'Senha atual errada.' });
          if (String(body.next || '').length < 4) return send(res, 400, { error: 'Senha nova muito curta.' });
          state.passwordHash = hashPassword(body.next);
          send(res, 200, { ok: true }, { 'Set-Cookie': `sessao=${sessionToken(state)}; HttpOnly; Path=/; Max-Age=2592000; SameSite=Lax` });
          return { save: true };
        }
        return send(res, 404, { error: 'Não encontrado.' });
      });
    }
    send(res, 404, { error: 'Não encontrado.' });
  } catch (e) {
    console.error(e);
    send(res, 500, { error: 'Erro no servidor. Tente de novo.' });
  }
});

// nunca derrubar o processo por erro solto (Render free: crash = 502 pra todo mundo)
process.on('unhandledRejection', e => console.error('unhandledRejection:', e));
process.on('uncaughtException', e => console.error('uncaughtException:', e));

server.listen(PORT, () => console.log('Barbearia Ramos no ar na porta ' + PORT + (TURSO_URL ? ' (banco Turso)' : ' (banco local)')));

// senha inicial opcional por variável de ambiente (depois do listen, sem bloquear)
if (process.env.BARBER_PASSWORD) {
  withState(state => {
    if (!state.passwordHash) { state.passwordHash = hashPassword(process.env.BARBER_PASSWORD); return { save: true }; }
  }).catch(e => console.error('BARBER_PASSWORD inicial:', e.message));
}
