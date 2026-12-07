/* Fresh Auditoria — Gestão Master (Moms Market / Fresh Market). Valores de venda em USD. */
(function(){
var FA={loja:'moms',de:'',ate:'',busca:'',sel:{},notas:null,vendas:null,mapa:null,emb:null,rows:[],somenteSemPar:false,carregando:false};
var TIPOS=['Unidade','Caixa','Fardo','Pacote','Outro'];
var LOJAS={moms:'Moms Market',fresh:'Fresh Market'};
var $f=function(s){return document.querySelector(s)};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var usd=function(n){return '$'+(Number(n)||0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})};
var num=function(n){return (Number(n)||0).toLocaleString('pt-BR',{maximumFractionDigits:2})};
var key=function(s){return String(s).trim().replace(/[.#$\[\]\/]/g,'_')};
function faToast(t){var e=document.createElement('div');e.textContent=t;e.style.cssText='position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#222;color:#fff;padding:11px 18px;border-radius:12px;font-size:14px;z-index:99999;max-width:90vw';document.body.appendChild(e);setTimeout(function(){e.remove()},3200)}
(function css(){if(document.getElementById('fa-css'))return;var s=document.createElement('style');s.id='fa-css';s.textContent=
'.fa-card{background:#fff;border:1px solid #e6e1d8;border-radius:14px;padding:14px;margin-bottom:12px}.fa-row{display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end}.fa-row>div{flex:1;min-width:130px}'+
'.fa-lb{font-size:11px;font-weight:700;color:#7a746b;text-transform:uppercase;display:block;margin-bottom:4px}.fa-in{width:100%;padding:9px 10px;border:1.5px solid #e6e1d8;border-radius:10px;font-size:14px;font-family:inherit;background:#fff}'+
'.fa-btn{border:0;border-radius:10px;padding:10px 14px;font-weight:700;font-size:13px;background:#1b1a19;color:#fff;cursor:pointer;font-family:inherit}.fa-btn.g{background:#fff;color:#1b1a19;border:1.5px solid #e6e1d8}.fa-btn.ok{background:#1d9e75}.fa-btn.sm{padding:6px 10px;font-size:12px}'+
'.fa-tw{overflow-x:auto}.fa-t{width:100%;border-collapse:collapse;font-size:13.5px}.fa-t th{text-align:left;font-size:10.5px;text-transform:uppercase;color:#7a746b;padding:7px 5px;border-bottom:2px solid #e6e1d8;white-space:nowrap;position:sticky;top:0;background:#fff}.fa-t td{padding:7px 5px;border-bottom:1px solid #eee;vertical-align:middle}'+
'.fa-chip{display:inline-block;padding:2px 8px;border-radius:99px;font-size:10.5px;font-weight:700;background:#eee;color:#555}.fa-chip.ok{background:#dff3ea;color:#127455}.fa-chip.er{background:#fbe0e0;color:#a52a2a}.fa-chip.wn{background:#fbf0cc;color:#8a6500}'+
'.fa-k{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px;margin-bottom:12px}.fa-k div{background:#fff;border:1px solid #e6e1d8;border-radius:12px;padding:10px}.fa-k b{font-size:20px;display:block}.fa-k span{font-size:11px;color:#7a746b}'+
'.fa-md{position:fixed;inset:0;background:#0008;display:flex;align-items:center;justify-content:center;z-index:9999;padding:12px}.fa-md>div{background:#fff;border-radius:16px;padding:16px;width:min(620px,100%);max-height:92vh;overflow:auto}';
document.head.appendChild(s)})();

var FB=function(p){return db.ref('fresh/'+p)};
function ymAtual(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')}
function carregar(cb){
  FA.carregando=true;
  Promise.all([FB('notas').once('value'),FB('vendas').once('value'),FB('mapa').once('value'),FB('embalagem').once('value'),FB('historico').once('value'),FB('vendasMeta').once('value')]).then(function(r){
    FA.vmeta=r[5].val()||{};
    FA.notas=r[0].val()||{};FA.vendas=r[1].val()||{};FA.mapa=r[2].val()||{};FA.emb=r[3].val()||{};FA.hist=r[4].val()||{};FA.carregando=false;cb&&cb();
  }).catch(function(e){FA.carregando=false;faToast('Erro ao carregar: '+e.message)});
}
function fdBR(d){var p=String(d||'').split('-');return p.length===3?p[2]+'/'+p[1]+'/'+p[0]:d}
function mesesNotas(){return Object.keys(FA.notas||{}).sort()}
function mesesVendas(){return Object.keys((FA.vendas||{})[FA.loja]||{}).sort()}
var CATS={BF:[1,'Papinhas / Baby food'],BC:[1,'Papinhas / Baby food'],FM:[1,'Papinhas / Baby food'],CL:[2,'Cereais e aveia'],HC:[2,'Cereais e aveia'],BN:[3,'Feijões e grãos'],WG:[4,'Tortilhas e pães'],PB:[5,'Pasta de amendoim'],TC:[6,'Enlatados (atum, sardinha, salmão)'],CF:[7,'Frutas em porção'],CJ:[8,'Sucos'],ML:[9,'Laticínios'],CH:[9,'Laticínios'],FF:[10,'Congelados'],FJ:[10,'Congelados'],NF:[11,'Água'],WS:[11,'Água'],H:[12,'Histórico de compras (planilha) — laticínios, ovos e outros']};
function pre(c){var m=/^[A-Za-z]+/.exec(c||'');return m?m[0].toUpperCase():'~'}
function catOf(c){var x=CATS[pre(c)];return x?{o:x[0],n:x[1]}:{o:99,n:'Outros'}}
function perPack(d){var m=/(\d+)\s*\/\s*CS/i.exec(d||'');return m?+m[1]:1}

/* ---- similaridade de nomes ---- */
var norm=function(s){return String(s||'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim()};
function bigr(s){var a={};s=' '+norm(s)+' ';for(var i=0;i<s.length-1;i++){var g=s.substr(i,2);a[g]=(a[g]||0)+1}return a}
function sim(a,b){var A=bigr(a),B=bigr(b),i=0,ta=0,tb=0,k;for(k in A){ta+=A[k];if(B[k])i+=Math.min(A[k],B[k])}for(k in B)tb+=B[k];var dice=ta+tb?2*i/(ta+tb):0;
  var STOP={oz:1,lb:1,cs:1,pk:1,pack:1,ct:1,the:1,of:1,and:1},wa=norm(a).split(' ').filter(function(x){return x&&!STOP[x]}),wb=norm(b).split(' ').filter(function(x){return x&&!STOP[x]}),inter=0;
  wa.forEach(function(x){if(wb.indexOf(x)>=0)inter++});var jac=(wa.length+wb.length-inter)?inter/(wa.length+wb.length-inter):0;return Math.max(dice,jac)}

/* ---- cálculo ---- */
function per(){var d=FA.de,a=FA.ate;if(d&&!a)a=d;if(a&&!d)d=a;return [d,a]}
function mcols(){return (FA.nm&&FA.nm.length>1)?FA.nm:[]}
function mcolsT(){return FA.showM?mcols():[]}
function mlab(m){return MN[+m.slice(5)-1]+'/'+m.slice(2,4)}
function mheads(){return mcolsT().map(function(m){return '<th style="text-align:right;padding:6px 3px;font-size:10px">'+mlab(m)+'</th>'}).join('')}
function mcells(r){return mcolsT().map(function(m){return '<td style="text-align:right;color:#7a746b;padding:6px 3px;font-size:12px">'+(r.mm&&r.mm[m]!=null?num(r.mm[m]):'')+'</td>'}).join('')}
function calcular(){
  var pp=per(),de=pp[0],ate=pp[1],out=[],mapa=(FA.mapa||{})[FA.loja]||{},vs=(FA.vendas||{})[FA.loja]||{};
  var nm=mesesNotas().filter(function(m){return (!de||m>=de)&&(!ate||m<=ate)}),vm=Object.keys(vs).filter(function(m){return (!de||m>=de)&&(!ate||m<=ate)});
  var acc={};
  nm.forEach(function(m){var it=FA.notas[m];Object.keys(it).forEach(function(c){var x=it[c],q=+x[FA.loja]||0;if(!acc[c])acc[c]={cod:x.cod||c,desc:x.desc,q:0,mm:{}};acc[c].q+=q;acc[c].mm[m]=(acc[c].mm[m]||0)+q;acc[c].desc=x.desc})});
  var hh=((FA.hist||{})[FA.loja])||{};
  Object.keys(hh).forEach(function(k){var x=hh[k],q=0,mm={};Object.keys(x.meses||{}).forEach(function(m){if((!de||m>=de)&&(!ate||m<=ate)){q+=+x.meses[m]||0;mm[m]=+x.meses[m]||0}});
    acc['H_'+k]={cod:'H'+String(x.ordem||0).padStart(2,'0'),desc:x.nome,q:q,mm:mm,hist:true}});
  var vend={};vm.forEach(function(m){var it=vs[m];Object.keys(it).forEach(function(u){var x=it[u];if(!vend[u])vend[u]={upc:u,nome:x.n,q:0,t:0};vend[u].q+=+x.q||0;vend[u].t+=+x.t||0;vend[u].nome=x.n})});
  var usados={};
  Object.keys(acc).forEach(function(c){
    var a=acc[c];if(!a.q)return;var mp=mapa[c],L=ups(mp),eb=(FA.emb||{})[c],def=!!eb,tipo=def?eb.tipo:(perPack(a.desc)>1?'Caixa':'Unidade'),unid=def?(+eb.qtd||1):perPack(a.desc),v=null;
    L.forEach(function(x){var s=vend[x.upc];if(s){v=v||{q:0,t:0};v.q+=s.q;v.t+=s.t}usados[x.upc]=1});
    if(tipo==='Unidade')unid=1;
    var un=a.q*unid;
    out.push({c:c,cod:a.cod,desc:a.desc,q:a.q,mm:a.mm||{},tipo:tipo,embDef:def,unid:unid,un:un,mapeado:!!mp,semEq:!!mp&&!L.length,upc:L.map(function(x){return x.upc}).join(' '),ups:L,pn:L.map(function(x){return x.nome}).join(' + '),vq:v?v.q:null,vt:v?v.t:null,dif:v?un-v.q:null});
  });
  /* venda compartilhada: itens que apontam para o mesmo produto de venda são somados e comparados 1 vez */
  (function(){var par={};function f(x){while(par[x]!==x)x=par[x]=par[par[x]];return x}
    out.forEach(function(r){r.ups.forEach(function(x){if(par[x.upc]==null)par[x.upc]=x.upc})});
    out.forEach(function(r){for(var i=1;i<r.ups.length;i++){par[f(r.ups[i].upc)]=f(r.ups[0].upc)}});
    var g={};out.forEach(function(r){if(r.vq==null||!r.ups.length)return;var k=f(r.ups[0].upc);(g[k]=g[k]||[]).push(r)});
    FA.corrigidos=[];
    Object.keys(g).forEach(function(k){var L=g[k];if(L.length<2)return;
      var seen={},vq=0,vt=0;L.forEach(function(r){r.ups.forEach(function(x){if(!seen[x.upc]&&vend[x.upc]){seen[x.upc]=1;vq+=vend[x.upc].q;vt+=vend[x.upc].t}})});
      var tot=L.reduce(function(s,r){return s+r.un},0),main=L.slice().sort(function(a,b){return b.un-a.un})[0];
      var cods=L.map(function(r){return r.cod}).join(' + ');
      L.forEach(function(r){FA.corrigidos.push({cod:r.cod,desc:r.desc,un:r.un,antes:r.dif,grupo:cods,venda:vq,vendaUsd:vt,totalComprado:tot,depois:r===main?tot-vq:0,principal:r===main});
        r.compart=cods;
        if(r===main){r.vq=vq;r.vt=vt;r.dif=tot-vq;r.pn=(r.pn||'')+' [venda compartilhada: '+cods+']'}
        else{r.vq=0;r.vt=0;r.dif=0;r.pn=(r.pn||'')+' [venda somada em '+main.cod+']'}})})})();
  out.sort(function(x,y){var a=catOf(x.cod),b=catOf(y.cod);if(a.o!==b.o)return a.o-b.o;var pa=pre(x.cod),pb=pre(y.cod);if(pa!==pb)return pa<pb?-1:1;var na=parseInt(String(x.cod).replace(/^[A-Za-z]+/,''),10)||0,nb=parseInt(String(y.cod).replace(/^[A-Za-z]+/,''),10)||0;if(na!==nb)return na-nb;return String(x.cod).localeCompare(String(y.cod))});
  FA.rows=out;FA.semItem=Object.keys(vend).filter(function(u){return !usados[u]}).map(function(u){return vend[u]}).sort(function(a,b){return b.t-a.t});
  FA.vendaTotal=Object.keys(vend).reduce(function(s,u){return s+vend[u].t},0);
  FA.nm=nm;FA.vm=vm;FA.vendTodos=vend;
}
function filtradas(){var q=norm(FA.busca),so=FA.soSel&&selCount();return FA.rows.filter(function(r){if(so&&!FA.sel[r.c])return false;if(FA.somenteSemPar&&r.mapeado)return false;return !q||norm(r.desc+' '+r.cod+' '+r.pn+' '+r.upc).indexOf(q)>=0})}
function vendasBuscaHtml(){
  var q=norm(FA.busca);if(!q)return '';
  var usados={};FA.rows.forEach(function(r){(r.ups||[]).forEach(function(x){usados[x.upc]=r.cod})});
  var v=FA.vendTodos||{},l=Object.keys(v).map(function(u){return v[u]}).filter(function(p){return norm(p.nome+' '+p.upc).indexOf(q)>=0}).sort(function(a,b){return b.t-a.t});
  var qt=0,tt=0;l.forEach(function(p){qt+=p.q;tt+=p.t});
  return '<div class="fa-card" style="border-color:#1d9e75"><b>Produtos de venda encontrados ('+l.length+')</b> <span style="font-size:12px;color:#7a746b">· '+num(qt)+' un · '+usd(tt)+' · período e loja selecionados</span>'+
  (l.length?'<div class="fa-tw" style="max-height:30vh;overflow:auto;margin-top:8px"><table class="fa-t"><thead><tr><th>Produto</th><th>Código</th><th style="text-align:right">Qtd vendida</th><th style="text-align:right">Venda (USD)</th><th>Vinculado a</th></tr></thead><tbody>'+l.slice(0,300).map(function(p){return '<tr><td><b>'+esc(p.nome)+'</b></td><td>'+esc(p.upc)+'</td><td style="text-align:right">'+num(p.q)+'</td><td style="text-align:right">'+usd(p.t)+'</td><td>'+'<button class="fa-btn '+(usados[p.upc]?'':'g')+'" style="padding:4px 10px;font-size:12px" data-vu="'+esc(p.upc)+'" onclick="FAx.vincVenda(this.getAttribute(\'data-vu\'))">'+(usados[p.upc]?esc(usados[p.upc])+' · trocar':'+ vincular')+'</button> <button class="fa-btn sm g" style="padding:4px 10px;font-size:12px" data-vu="'+esc(p.upc)+'" onclick="FAx.histVenda(this.getAttribute(\'data-vu\'))">Histórico</button></td></tr>'}).join('')+'</tbody></table></div>':'<div style="font-size:12.5px;color:#7a746b;margin-top:6px">Nenhuma venda com esse nome ou código no período.</div>')+'</div>';
}

/* ---- tela ---- */
window.renderHomeTabFresh=function(body){
  FA.body=body;
  if(!FA.de){FA.de='';FA.ate=''}
  if(!FA.notas){body.innerHTML='<div class="fa-card">Carregando…</div>';carregar(function(){renderHomeTabFresh(body)});return}
  calcular();
  var nm=mesesNotas(),vm=mesesVendas();
  var opts=function(l,sel){return '<option value="">—</option>'+l.map(function(m){return '<option'+(m===sel?' selected':'')+'>'+m+'</option>'}).join('')};
  var all=nm.concat(vm).filter(function(v,i,a){return a.indexOf(v)===i}).sort();
  var lin=filtradas(),comPar=FA.rows.filter(function(r){return r.mapeado&&!r.semEq}).length;
  var somaDif=lin.reduce(function(s,r){return s+(r.dif||0)},0),somaUsd=lin.reduce(function(s,r){return s+(r.vt||0)},0);
  body.innerHTML=
  '<div class="fa-card"><div class="fa-row"><div><label class="fa-lb">Loja</label><select class="fa-in" onchange="FAx.loja(this.value)"><option value="moms"'+(FA.loja==='moms'?' selected':'')+'>Moms Market</option><option value="fresh"'+(FA.loja==='fresh'?' selected':'')+'>Fresh Market</option></select></div>'+
  '<div><label class="fa-lb">De (mês)</label><select class="fa-in" onchange="FAx.de(this.value)">'+opts(all,FA.de)+'</select></div><div><label class="fa-lb">Até (mês)</label><select class="fa-in" onchange="FAx.ate(this.value)">'+opts(all,FA.ate)+'</select></div></div>'+
  '<div class="fa-row" style="margin-top:10px"><button class="fa-btn g" onclick="FAx.impNotas()">⬆ Importar notas fiscais (xlsx)</button><button class="fa-btn g" onclick="FAx.impVendas()">⬆ Importar vendas por item (xlsx)</button></div>'+
  '<div style="font-size:12px;color:#7a746b;margin-top:8px">Notas: '+nm.length+' mês(es) · Vendas '+LOJAS[FA.loja]+': '+vm.length+' relatório(s) ('+(vm.map(function(m){var x=((FA.vmeta||{})[FA.loja]||{})[m];return m.slice(5)+'/'+m.slice(0,4)}).join('; ')||'nenhum')+') · valores de venda em dólar (USD).</div></div>'+
  '<div class="fa-k"><div><b>'+FA.rows.length+'</b><span>Itens comprados no período</span></div><div><b>'+comPar+'</b><span>Itens vinculados</span></div><div><b style="color:#b00020">'+(FA.rows.length-comPar)+'</b><span>Sem vínculo</span></div><div onclick="FAx.verVendas()" style="cursor:pointer;border-color:#1d9e75" title="Clique para ver todos os produtos vendidos"><b>'+usd(FA.vendaTotal)+'</b><span>Vendas no período (USD) · <u>ver produtos</u></span></div></div>'+
  '<div class="fa-card"><div class="fa-row"><div style="flex:2"><label class="fa-lb">Filtrar por nome ou código (compras e vendas)</label><input class="fa-in" id="fa-q" placeholder="compra ou venda — ex.: gerber, cheerios, BC03, 016000487697" value="'+esc(FA.busca)+'" oninput="FAx.busca(this.value)"></div>'+
  '<div style="flex:0 0 auto"><label class="fa-lb">&nbsp;</label><label style="font-size:13px;display:flex;gap:6px;align-items:center"><input type="checkbox" '+(FA.somenteSemPar?'checked':'')+' onchange="FAx.semPar(this.checked)"> só sem vínculo</label></div></div>'+
  '<div class="fa-row" style="margin-top:10px"><button class="fa-btn sm g" onclick="FAx.todos(true)">Marcar filtrados</button>'+((FA.nm&&FA.nm.length>1)?'<button class="fa-btn sm g" onclick="FAx.togM()">'+(FA.showM?'Ocultar meses':'Mostrar meses')+'</button>':'')+'<button class="fa-btn sm g" onclick="FAx.todos(false)">Limpar marcação</button><button class="fa-btn sm g" onclick="FAx.embLote()">Editar embalagem em lote</button><button class="fa-btn sm ok" onclick="FAx.selProd()">📑 Relatório por produto (mensal)</button><button class="fa-btn sm" onclick="FAx.selProd()">Selecionar produtos (compra / venda)'+(selCount()||selVCount()?' · '+selCount()+' / '+selVCount():'')+'</button>'+(FA.soSel&&selCount()?'<button class="fa-btn sm g" onclick="FAx.verTodos()">Mostrar todos</button>':'')+
  '<button class="fa-btn sm" style="background:#7a1f1f;color:#fff;border-color:#7a1f1f" onclick="FAx.pdfNeg()">PDF dos negativos — '+LOJAS[FA.loja]+'</button> <button class="fa-btn sm ok" onclick="FAx.pdf()">PDF ('+(selCount()||'filtrados')+')</button><button class="fa-btn sm ok" onclick="FAx.xls()">Excel ('+(selCount()||'filtrados')+')</button><button class="fa-btn sm" onclick="FAx.audit()" title="Planilha com resumo, total geral, totais anuais e uma aba por mês">Relatório de auditoria — '+LOJAS[FA.loja]+'</button></div></div>'+
  vendasBuscaHtml()+vendasSelHtml()+
  '<div class="fa-card"><div class="fa-tw" style="max-height:84vh;overflow:auto;padding-bottom:8px"><table class="fa-t"><thead><tr><th></th><th>Cód.</th><th>Item (nota fiscal)</th><th>Qtd na nota'+(mcolsT().length?' (total)':'')+'</th>'+mheads()+'<th>Comprado em / unidades por embalagem</th><th>Total em unidades</th><th>Produto nas vendas</th><th>Qtd vendida</th><th>Venda (USD)</th><th>Diferença</th></tr></thead><tbody>'+
  (lin.map(function(r,i){var cn=catOf(r.cod).n,hd=(i===0||catOf(lin[i-1].cod).n!==cn)?'<tr><td colspan="'+(11+mcolsT().length)+'" style="background:#f4efe6;font-weight:800;padding:8px 6px;color:#4a463f">'+esc(cn)+'</td></tr>':'';return hd+'<tr><td><input type="checkbox" '+(FA.sel[r.c]?'checked':'')+' onchange="FAx.mark(\''+r.c+'\',this.checked)"></td><td>'+esc(r.cod)+'</td><td style="min-width:150px"><b>'+esc(r.desc)+'</b><br><button class="fa-btn sm '+(r.mapeado?'g':'')+'" style="margin-top:4px;padding:3px 10px;font-size:12px" onclick="FAx.vinc(\''+r.c+'\')">'+(r.mapeado?'Editar vínculo':'Vincular')+'</button></td><td>'+num(r.q)+'</td>'+mcells(r)+'<td style="white-space:nowrap"><div style="white-space:normal;font-size:12px;font-weight:700;color:#4a463f;max-width:260px;line-height:1.25;margin-bottom:4px">'+esc(r.desc)+'</div><select class="fa-in" style="padding:5px;width:90px" onchange="FAx.embTipo(\''+r.c+'\',this.value)">'+TIPOS.map(function(t){return '<option'+(t===r.tipo?' selected':'')+'>'+t+'</option>'}).join('')+'</select> <span style="color:#7a746b">×</span> <input class="fa-in" type="number" min="1" style="padding:5px;width:62px" value="'+r.unid+'" title="Unidades dentro de cada embalagem" onchange="FAx.embQtd(\''+r.c+'\',this.value)">'+(r.embDef?'':' <span class="fa-chip wn" title="Definido automaticamente pela descrição. Confira.">auto</span>')+'</td><td><b>'+num(r.un)+'</b></td><td>'+(r.semEq?'<span class="fa-chip">sem equivalente</span>':r.mapeado?esc(r.pn):'<span class="fa-chip er">sem vínculo</span>')+'</td><td>'+(r.vq==null?'':num(r.vq))+'</td><td>'+(r.vt==null?'':usd(r.vt))+'</td><td style="color:'+(r.dif>0?'#127455':r.dif<0?'#b00020':'inherit')+'">'+(r.dif==null?'':num(r.dif))+'</td></tr>'}).join('')||'<tr><td colspan="'+(11+mcolsT().length)+'" style="color:#7a746b;padding:14px">Nenhum item. Importe as notas fiscais e as vendas, ou ajuste o filtro.</td></tr>')+
  '</tbody><tfoot><tr><td colspan="'+(8+mcolsT().length)+'" style="font-weight:700;padding:8px 5px">Total dos itens listados</td><td style="font-weight:700">'+usd(somaUsd)+'</td><td style="font-weight:700">'+num(somaDif)+'</td><td></td></tr></tfoot></table></div>'+
  '<div style="font-size:11.5px;color:#7a746b;margin-top:8px">Diferença = unidades na nota − unidades vendidas (positiva: entrou mais do que vendeu; negativa: vendeu mais do que a nota mostra). Um período curto não considera estoque inicial e final.</div></div>'+
  histHtml()+
  '<div class="fa-card"><b>Vendas sem item na nota ('+FA.semItem.length+')</b><div class="fa-tw" style="max-height:78vh;overflow:auto;margin-top:8px;padding-bottom:8px"><table class="fa-t"><thead><tr><th>Produto</th><th>Código</th><th>Qtd vendida</th><th>Venda (USD)</th><th></th></tr></thead><tbody>'+
  (FA.semItem.slice(0,300).map(function(v){return '<tr><td>'+esc(v.nome)+'</td><td>'+esc(v.upc)+'</td><td>'+num(v.q)+'</td><td>'+usd(v.t)+'</td><td style="white-space:nowrap"><button class="fa-btn sm g" style="padding:3px 10px;font-size:12px" data-vu="'+esc(v.upc)+'" onclick="FAx.histVenda(this.getAttribute(\'data-vu\'))">Histórico</button> <button class="fa-btn sm" style="padding:3px 10px;font-size:12px" data-vu="'+esc(v.upc)+'" onclick="FAx.vincVenda(this.getAttribute(\'data-vu\'))">Vincular</button></td></tr>'}).join('')||'<tr><td colspan="5" style="color:#7a746b">Nada pendente.</td></tr>')+'</tbody></table></div></div>';
  var q=$f('#fa-q');if(q&&document.activeElement&&document.activeElement.id==='fa-q'){q.focus();q.setSelectionRange(q.value.length,q.value.length)}
};
/* mantém a posição da tela (página + tabelas) ao redesenhar, ex.: depois de vincular */
(function(){var orig=window.renderHomeTabFresh;
  window.renderHomeTabFresh=function(body){
    var pos=[],el=body;while(el&&el!==document.documentElement){if(el.scrollTop||el.scrollLeft)pos.push([el,el.scrollTop,el.scrollLeft]);el=el.parentElement}
    var wy=window.scrollY,wx=window.scrollX,tw=[].map.call(body.querySelectorAll('.fa-tw'),function(e){return [e.scrollTop,e.scrollLeft]});
    var r=orig.call(this,body);
    function back(){pos.forEach(function(p){p[0].scrollTop=p[1];p[0].scrollLeft=p[2]});window.scrollTo(wx,wy);[].forEach.call(body.querySelectorAll('.fa-tw'),function(e,i){if(tw[i]){e.scrollTop=tw[i][0];e.scrollLeft=tw[i][1]}})}
    back();requestAnimationFrame(back);setTimeout(back,150);
    return r}})();
var MN=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
function histLinhas(){
  var h=((FA.hist||{})[FA.loja])||{},q=norm(FA.busca),ms={};
  var l=Object.keys(h).map(function(k){h[k].k=k;return h[k]}).filter(function(x){return !q||norm(x.nome).indexOf(q)>=0}).sort(function(a,b){return (a.ordem||0)-(b.ordem||0)});
  l.forEach(function(x){Object.keys(x.meses||{}).forEach(function(m){ms[m]=1})});
  var pp=per(),cols=Object.keys(ms).sort().filter(function(m){return (!pp[0]||m>=pp[0])&&(!pp[1]||m<=pp[1])});
  return {l:l,cols:cols};
}
function histHtml(){
  var H=histLinhas();if(!H.l.length)return '';
  var lab=function(m){return MN[+m.slice(5)-1]+'/'+m.slice(2,4)},tot={};
  var rows=H.l.map(function(x){var s=0;H.cols.forEach(function(m){s+=+x.meses[m]||0});return '<tr><td style="white-space:nowrap"><b>'+esc(x.nome)+'</b></td>'+H.cols.map(function(m){var v=x.meses[m];tot[m]=(tot[m]||0)+(+v||0);return '<td style="text-align:right">'+(v==null?'':num(v))+'</td>'}).join('')+'<td style="text-align:right;font-weight:700">'+num(s)+'</td><td style="white-space:nowrap">'+(function(){var c='H_'+x.k,mp=(((FA.mapa||{})[FA.loja])||{})[c];return '<button class="fa-btn sm '+(mp?'':'g')+'" onclick="FAx.vinc(\''+c+'\')">'+(mp?(mp.upc?esc(mp.nome).slice(0,28)+' · editar':'sem equivalente · editar'):'Vincular')+'</button>'})()+'</td></tr>'}).join('');
  var gt=0;H.cols.forEach(function(m){gt+=tot[m]||0});
  return '<div class="fa-card"><div class="fa-row"><div style="flex:2"><b>Histórico de compras — '+LOJAS[FA.loja]+'</b><div style="font-size:12px;color:#7a746b">Quantidades por mês, respeitando o filtro de nome e o período acima. Meses em branco = sem compra.</div></div><div style="flex:0 0 auto"><button class="fa-btn sm ok" onclick="FAx.histXls()">Excel do histórico</button></div></div><div class="fa-tw" style="max-height:44vh;overflow:auto;margin-top:8px"><table class="fa-t"><thead><tr><th>Item</th>'+H.cols.map(function(m){return '<th style="text-align:right">'+lab(m)+'</th>'}).join('')+'<th style="text-align:right">Total</th><th>Vínculo</th></tr></thead><tbody>'+(rows||'<tr><td colspan="'+(H.cols.length+3)+'" style="color:#7a746b;padding:10px">Nenhum item no filtro.</td></tr>')+'</tbody><tfoot><tr><td style="font-weight:700">Total</td>'+H.cols.map(function(m){return '<td style="text-align:right;font-weight:700">'+num(tot[m]||0)+'</td>'}).join('')+'<td style="text-align:right;font-weight:700">'+num(gt)+'</td><td></td></tr></tfoot></table></div></div>';
}
function histXls(){
  var H=histLinhas();if(!H.l.length){faToast('Nada para exportar');return}
  var aoa=[['Item'].concat(H.cols,['Total'])];
  H.l.forEach(function(x){var s=0,r=[x.nome];H.cols.forEach(function(m){var v=x.meses[m];r.push(v==null?'':+v);s+=+v||0});r.push(s);aoa.push(r)});
  var ws=XLSX.utils.aoa_to_sheet(aoa),wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Historico '+FA.loja);XLSX.writeFile(wb,'Historico_compras_'+FA.loja+'.xlsx');
}
function abrirVendas(){
  var v=FA.vendTodos||{},usados={};
  FA.rows.forEach(function(r){(r.ups||[]).forEach(function(x){usados[x.upc]=r.cod})});
  var l=Object.keys(v).map(function(u){return v[u]}).sort(function(a,b){return b.t-a.t});
  var md=document.createElement('div');md.className='fa-md';
  md.innerHTML='<div style="width:min(900px,100%)"><h3 style="margin:0 0 4px">Produtos vendidos — '+LOJAS[FA.loja]+'</h3><div style="font-size:12px;color:#7a746b;margin-bottom:8px">Período: '+esc(periodoTxt())+' · valores em dólar (USD) · <span id="vv-n"></span></div><div class="fa-row"><div style="flex:2"><input class="fa-in" id="vv-q" placeholder="filtrar por nome ou código"></div><div style="flex:0 0 auto"><button class="fa-btn sm ok" id="vv-x">Excel</button> <button class="fa-btn sm" id="vv-h" title="Todos os produtos, mês a mês">Histórico mensal (Excel)</button> <button class="fa-btn sm g" id="vv-c">Fechar</button></div></div><div class="fa-tw" style="max-height:60vh;overflow:auto;margin-top:8px"><table class="fa-t"><thead><tr><th>Produto</th><th>Código</th><th style="text-align:right">Qtd vendida</th><th style="text-align:right">Venda (USD)</th><th>Vinculado a</th><th></th></tr></thead><tbody id="vv-b"></tbody><tfoot id="vv-f"></tfoot></table></div></div>';
  document.body.appendChild(md);
  var $m=function(s){return md.querySelector(s)};
  function lf(){var q=norm($m('#vv-q').value);return l.filter(function(p){return !q||norm(p.nome+' '+p.upc).indexOf(q)>=0})}
  function pinta(){var f=lf(),q=0,t=0;f.forEach(function(p){q+=p.q;t+=p.t});
    $m('#vv-b').innerHTML=f.map(function(p){return '<tr><td><b>'+esc(p.nome)+'</b></td><td>'+esc(p.upc)+'</td><td style="text-align:right">'+num(p.q)+'</td><td style="text-align:right">'+usd(p.t)+'</td><td>'+(usados[p.upc]?'<span class="fa-chip ok">'+esc(usados[p.upc])+'</span>':'<span class="fa-chip">sem vínculo</span>')+'</td><td><button class="fa-btn sm g" style="padding:3px 10px;font-size:12px" data-vu="'+esc(p.upc)+'" onclick="FAx.histVenda(this.getAttribute(\'data-vu\'))">Histórico</button></td></tr>'}).join('')||'<tr><td colspan="6" style="color:#7a746b;padding:12px">Nenhuma venda no período. Importe as vendas ou ajuste o período.</td></tr>';
    $m('#vv-f').innerHTML='<tr><td colspan="2" style="font-weight:700">Total</td><td style="text-align:right;font-weight:700">'+num(q)+'</td><td style="text-align:right;font-weight:700">'+usd(t)+'</td><td></td></tr>';
    $m('#vv-n').textContent=f.length+' produto(s)'}
  $m('#vv-q').oninput=pinta;$m('#vv-c').onclick=function(){md.remove()};$m('#vv-h').onclick=function(){histVendasTodos()};
  $m('#vv-x').onclick=function(){var f=lf();if(!f.length){faToast('Nada para exportar');return}
    var aoa=[['Produto','Código','Qtd vendida','Venda (USD)','Vinculado a']];f.forEach(function(p){aoa.push([p.nome,p.upc,p.q,p.t,usados[p.upc]||''])});
    var ws=XLSX.utils.aoa_to_sheet(aoa);ws['!cols']=[{wch:44},{wch:16},{wch:12},{wch:12},{wch:14}];var wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Vendas');XLSX.writeFile(wb,'Vendas_'+LOJAS[FA.loja].replace(/\s/g,'_')+'_'+periodoTxt().replace(/\s/g,'')+'.xlsx')};
  pinta();
}
function mesLb(m){return MN[+m.slice(5)-1]+'/'+m.slice(0,4)}
function histVenda(upc){
  var vs=(FA.vendas||{})[FA.loja]||{},ms=Object.keys(vs).sort(),nome=upc,linhas=[],tq=0,tt=0,ano={};
  ms.forEach(function(m){var x=vs[m][upc];if(x){nome=x.n||nome;var q=+x.q||0,t=+x.t||0;linhas.push({m:m,q:q,t:t});tq+=q;tt+=t;var y=m.slice(0,4);ano[y]=ano[y]||{q:0,t:0};ano[y].q+=q;ano[y].t+=t}});
  var md=document.createElement('div');md.className='fa-md';
  var sem=ms.filter(function(m){return !vs[m][upc]}).length;
  md.innerHTML='<div style="width:min(640px,100%)"><h3 style="margin:0 0 2px">'+esc(nome)+'</h3><div style="font-size:12px;color:#7a746b;margin-bottom:8px">Código '+esc(upc)+' · '+LOJAS[FA.loja]+' · histórico de vendas mês a mês (USD)'+(sem?' · sem venda em '+sem+' mês(es)':'')+'</div>'+
  '<div class="fa-tw" style="max-height:55vh;overflow:auto"><table class="fa-t"><thead><tr><th>Mês</th><th style="text-align:right">Qtd vendida</th><th style="text-align:right">Venda (USD)</th><th style="text-align:right">Preço médio</th></tr></thead><tbody>'+
  (linhas.map(function(l){return '<tr><td>'+mesLb(l.m)+'</td><td style="text-align:right">'+num(l.q)+'</td><td style="text-align:right">'+usd(l.t)+'</td><td style="text-align:right">'+(l.q?usd(l.t/l.q):'')+'</td></tr>'}).join('')||'<tr><td colspan="4" style="color:#7a746b;padding:12px">Sem vendas registradas para este produto.</td></tr>')+
  '</tbody><tfoot>'+Object.keys(ano).sort().map(function(y){return '<tr><td style="font-weight:700">Total '+y+'</td><td style="text-align:right;font-weight:700">'+num(ano[y].q)+'</td><td style="text-align:right;font-weight:700">'+usd(ano[y].t)+'</td><td></td></tr>'}).join('')+'<tr><td style="font-weight:700">Total geral</td><td style="text-align:right;font-weight:700">'+num(tq)+'</td><td style="text-align:right;font-weight:700">'+usd(tt)+'</td><td style="text-align:right;font-weight:700">'+(tq?usd(tt/tq):'')+'</td></tr></tfoot></table></div>'+
  '<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:10px"><button class="fa-btn sm g" id="hv-v">Vincular</button><button class="fa-btn sm ok" id="hv-x">Excel</button><button class="fa-btn sm g" id="hv-c">Fechar</button></div></div>';
  document.body.appendChild(md);
  md.querySelector('#hv-c').onclick=function(){md.remove()};
  md.querySelector('#hv-v').onclick=function(){md.remove();abrirVinculoVenda(upc)};
  md.querySelector('#hv-x').onclick=function(){if(!linhas.length){faToast('Sem vendas para exportar');return}
    var a=[['Histórico de vendas — '+nome],['Código '+upc+' · '+LOJAS[FA.loja]],[],['Mês','Qtd vendida','Venda (USD)','Preço médio (USD)']];
    linhas.forEach(function(l){a.push([mesLb(l.m),l.q,Math.round(l.t*100)/100,l.q?Math.round(l.t/l.q*100)/100:''])});
    a.push([]);Object.keys(ano).sort().forEach(function(y){a.push(['Total '+y,ano[y].q,Math.round(ano[y].t*100)/100,''])});a.push(['Total geral',tq,Math.round(tt*100)/100,tq?Math.round(tt/tq*100)/100:'']);
    var ws=XLSX.utils.aoa_to_sheet(a);ws['!cols']=[{wch:22},{wch:14},{wch:14},{wch:18}];var wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Historico');
    XLSX.writeFile(wb,'Historico_'+String(nome).replace(/[^A-Za-z0-9]+/g,'_').slice(0,40)+'_'+LOJAS[FA.loja].replace(/\s/g,'_')+'.xlsx')};
}
function histVendasTodos(){
  var vs=(FA.vendas||{})[FA.loja]||{},ms=Object.keys(vs).sort();if(!ms.length){faToast('Sem vendas importadas');return}
  var P={};ms.forEach(function(m){Object.keys(vs[m]).forEach(function(u){var x=vs[m][u];if(!P[u])P[u]={nome:x.n,q:{},t:{}};P[u].nome=x.n;P[u].q[m]=+x.q||0;P[u].t[m]=+x.t||0})});
  var us=Object.keys(P).sort(function(a,b){var sa=0,sb=0;ms.forEach(function(m){sa+=P[a].t[m]||0;sb+=P[b].t[m]||0});return sb-sa});
  var h=['Produto','Código'].concat(ms.map(mesLb)).concat(['Total']),aq=[['Quantidade vendida por mês — '+LOJAS[FA.loja]],[],h],at=[['Venda (USD) por mês — '+LOJAS[FA.loja]],[],h];
  us.forEach(function(u){var p=P[u],rq=[p.nome,u],rt=[p.nome,u],sq=0,st=0;ms.forEach(function(m){var q=p.q[m]||0,t=p.t[m]||0;rq.push(q||'');rt.push(q?Math.round(t*100)/100:'');sq+=q;st+=t});rq.push(sq);rt.push(Math.round(st*100)/100);aq.push(rq);at.push(rt)});
  var wb=XLSX.utils.book_new(),w1=XLSX.utils.aoa_to_sheet(aq),w2=XLSX.utils.aoa_to_sheet(at),cw=[{wch:44},{wch:16}].concat(ms.map(function(){return {wch:10}})).concat([{wch:12}]);w1['!cols']=cw;w2['!cols']=cw;
  XLSX.utils.book_append_sheet(wb,w1,'Quantidade');XLSX.utils.book_append_sheet(wb,w2,'Venda USD');
  XLSX.writeFile(wb,'Historico_vendas_por_produto_'+LOJAS[FA.loja].replace(/\s/g,'_')+'.xlsx');faToast('Histórico exportado: '+us.length+' produtos')}
function selVCount(){return Object.keys(FA.selV||{}).filter(function(k){return FA.selV[k]}).length}
function vendasSelHtml(){
  var n=selVCount();if(!n)return '';
  var l=produtosVendas().filter(function(p){return FA.selV[p.upc]}),q=0,t=0;l.forEach(function(p){q+=p.q;t+=p.t});
  return '<div class="fa-card"><b>Produtos de venda selecionados ('+n+')</b> <span style="font-size:12px;color:#7a746b">· '+num(q)+' un · '+usd(t)+'</span><div class="fa-tw" style="max-height:26vh;overflow:auto;margin-top:8px"><table class="fa-t"><thead><tr><th>Produto</th><th>Código</th><th>Qtd vendida</th><th>Venda (USD)</th></tr></thead><tbody>'+l.map(function(p){return '<tr><td>'+esc(p.nome)+'</td><td>'+esc(p.upc)+'</td><td>'+num(p.q)+'</td><td>'+usd(p.t)+'</td></tr>'}).join('')+'</tbody></table></div></div>';
}
function abrirSel(){
  FA.selV=FA.selV||{};
  var prods=produtosVendas().sort(function(a,b){return a.nome.localeCompare(b.nome)});
  var md=document.createElement('div');md.className='fa-md';
  md.innerHTML='<div style="width:min(900px,100%)"><h3 style="margin:0 0 4px">Selecionar produtos</h3><div style="font-size:12px;color:#7a746b;margin-bottom:10px">Marque os itens de <b>compra</b> (notas) e de <b>venda</b>. Use o filtro de cada lado. Os marcados de compra entram nos relatórios PDF/Excel; os de venda aparecem em um quadro próprio. Com 1 de cada, dá para vincular os dois.</div>'+
  '<div class="fa-row" style="align-items:flex-start"><div style="min-width:280px"><label class="fa-lb">Produtos de compra (<span id="sc-n"></span>)</label><input class="fa-in" id="sc-q" placeholder="filtrar compra"><div style="margin:6px 0"><button class="fa-btn sm g" id="sc-all">Marcar filtrados</button> <button class="fa-btn sm g" id="sc-none">Limpar</button></div><div id="sc-l" style="max-height:44vh;overflow:auto;border:1px solid #eee;border-radius:10px"></div></div>'+
  '<div style="min-width:280px"><label class="fa-lb">Produtos de venda — '+LOJAS[FA.loja]+' (<span id="sv-n"></span>)</label><input class="fa-in" id="sv-q" placeholder="filtrar venda"><div style="margin:6px 0"><button class="fa-btn sm g" id="sv-all">Marcar filtrados</button> <button class="fa-btn sm g" id="sv-none">Limpar</button></div><div id="sv-l" style="max-height:44vh;overflow:auto;border:1px solid #eee;border-radius:10px"></div></div></div>'+
  '<div class="fa-row" style="margin-top:12px"><button class="fa-btn ok" id="s-ok">Aplicar</button><button class="fa-btn ok" id="s-rel" style="background:#7a1f1f;border-color:#7a1f1f">📑 Gerar relatório mensal (PDF)</button><button class="fa-btn" id="s-vinc">Vincular 1 compra ↔ 1 venda</button><button class="fa-btn g" id="s-c">Fechar</button></div></div>';
  document.body.appendChild(md);
  var $m=function(s){return md.querySelector(s)};
  function lc(){var q=norm($m('#sc-q').value);return FA.rows.filter(function(r){return !q||norm(r.cod+' '+r.desc).indexOf(q)>=0})}
  function lv(){var q=norm($m('#sv-q').value);return prods.filter(function(p){return !q||norm(p.nome+' '+p.upc).indexOf(q)>=0})}
  function pinta(){
    $m('#sc-l').innerHTML=lc().map(function(r){return '<label style="display:flex;gap:8px;padding:6px 8px;border-bottom:1px solid #f1f1f1;font-size:12.5px;align-items:center;cursor:pointer"><input type="checkbox" style="width:18px;height:18px;min-width:18px;flex:0 0 18px;padding:0;margin:0;accent-color:#1d9e75;appearance:auto;-webkit-appearance:checkbox;cursor:pointer" data-c="'+esc(r.c)+'" '+(FA.sel[r.c]?'checked':'')+'><span><b>'+esc(r.cod)+'</b> '+esc(r.desc)+'</span></label>'}).join('')||'<div style="padding:10px;color:#7a746b;font-size:12px">Nenhum item.</div>';
    $m('#sv-l').innerHTML=lv().map(function(p){return '<label style="display:flex;gap:8px;padding:6px 8px;border-bottom:1px solid #f1f1f1;font-size:12.5px;align-items:center;cursor:pointer"><input type="checkbox" style="width:18px;height:18px;min-width:18px;flex:0 0 18px;padding:0;margin:0;accent-color:#1d9e75;appearance:auto;-webkit-appearance:checkbox;cursor:pointer" data-u="'+esc(p.upc)+'" '+(FA.selV[p.upc]?'checked':'')+'><span>'+esc(p.nome)+' <span style="color:#7a746b">· '+num(p.q)+' un</span></span></label>'}).join('')||'<div style="padding:10px;color:#7a746b;font-size:12px">Nenhum produto de venda importado para esta loja.</div>';
    $m('#sc-n').textContent=selCount()+' marcados';$m('#sv-n').textContent=selVCount()+' marcados';
    $m('#sc-l').querySelectorAll('input').forEach(function(i){i.onchange=function(){FA.sel[i.getAttribute('data-c')]=i.checked;$m('#sc-n').textContent=selCount()+' marcados'}});
    $m('#sv-l').querySelectorAll('input').forEach(function(i){i.onchange=function(){FA.selV[i.getAttribute('data-u')]=i.checked;$m('#sv-n').textContent=selVCount()+' marcados'}});
  }
  $m('#sc-q').oninput=pinta;$m('#sv-q').oninput=pinta;
  $m('#sc-all').onclick=function(){lc().forEach(function(r){FA.sel[r.c]=true});pinta()};$m('#sc-none').onclick=function(){FA.sel={};pinta()};
  $m('#sv-all').onclick=function(){lv().forEach(function(p){FA.selV[p.upc]=true});pinta()};$m('#sv-none').onclick=function(){FA.selV={};pinta()};
  $m('#s-c').onclick=function(){md.remove();redraw()};
  $m('#s-ok').onclick=function(){FA.soSel=selCount()>0;md.remove();redraw()};
  $m('#s-rel').onclick=function(){if(!selCount()&&!selVCount()){faToast('Marque ao menos 1 produto');return}try{gerarPdfProd()}catch(e){faToast('Erro ao gerar: '+e.message)}};
  $m('#s-vinc').onclick=function(){
    var cs=Object.keys(FA.sel).filter(function(k){return FA.sel[k]}),us=Object.keys(FA.selV).filter(function(k){return FA.selV[k]});
    if(cs.length!==1||us.length!==1){faToast('Marque exatamente 1 item de compra e 1 de venda');return}
    var p=prods.filter(function(x){return x.upc===us[0]})[0],o={upc:us[0],nome:p?p.nome:''};
    (FA.mapa=FA.mapa||{})[FA.loja]=FA.mapa[FA.loja]||{};FA.mapa[FA.loja][cs[0]]=o;
    FB('mapa/'+FA.loja+'/'+cs[0]).set(o).then(function(){faToast('Itens vinculados');FA.sel={};FA.selV={};FA.soSel=false;md.remove();redraw()}).catch(function(e){faToast('Erro: '+e.message)});
  };
  pinta();
}
function selCount(){return Object.keys(FA.sel).filter(function(k){return FA.sel[k]}).length}
function redraw(){if(FA.body){var q=$f('#fa-q'),foc=q&&document.activeElement===q,tw=FA.body.querySelector('.fa-tw'),st=tw?tw.scrollTop:0;renderHomeTabFresh(FA.body);var t2=FA.body.querySelector('.fa-tw');if(t2)t2.scrollTop=st;if(foc){q=$f('#fa-q');q.focus();q.setSelectionRange(q.value.length,q.value.length)}}}

/* ---- ações ---- */
function linhasExport(){var s=selCount();var l=s?FA.rows.filter(function(r){return FA.sel[r.c]}):filtradas();return l}
var FAx=window.FAx={
  corr:function(l){var a=FA.loja;FA.loja=l||a;calcular();var r=FA.corrigidos;FA.loja=a;calcular();return r},
  loja:function(v){FA.loja=v;FA.sel={};redraw()},de:function(v){FA.de=v;redraw()},ate:function(v){FA.ate=v;redraw()},
  busca:function(v){FA.busca=v;redraw()},semPar:function(v){FA.somenteSemPar=v;redraw()},
  mark:function(c,v){FA.sel[c]=v;redraw()},
  todos:function(v){FA.sel={};if(v)filtradas().forEach(function(r){FA.sel[r.c]=true});redraw()},
  impNotas:function(){abrirArquivo(function(f){lerNotas(f)})},
  impVendas:function(){perguntaPeriodo()},
  vinc:function(c){abrirVinculo(c)},
  vincVenda:function(u){abrirVinculoVenda(u)},
  audit:function(){gerarAuditoria()},
  embTipo:function(c,t){var r=FA.rows.filter(function(x){return x.c===c})[0];salvaEmb(c,t,t==='Unidade'?1:Math.max(1,r?r.unid:1))},
  embQtd:function(c,v){var r=FA.rows.filter(function(x){return x.c===c})[0],q=Math.max(1,Math.round(+v)||1),t=r?r.tipo:'Caixa';if(t==='Unidade'&&q>1)t='Caixa';salvaEmb(c,t,q)},
  embLote:function(){embLote()},selProd:function(){abrirSel()},verVendas:function(){abrirVendas()},histVenda:function(u){histVenda(u)},togM:function(){FA.showM=!FA.showM;redraw()},histTodos:function(){histVendasTodos()},histXls:function(){histXls()},verTodos:function(){FA.soSel=false;redraw()},
  pdfProd:function(){gerarPdfProd()},pdf:function(){gerarPdf()},pdfNeg:function(){gerarPdfNeg()},xls:function(){gerarXls()},
  lerNotas:function(f){lerNotas(f)},lerVendas:function(f,loja,mes){lerVendas(f,loja,mes)}
};
function abrirArquivo(cb){var i=document.createElement('input');i.type='file';i.accept='.xlsx,.xls,.csv';i.style.display='none';i.onchange=function(){if(i.files[0])cb(i.files[0]);i.remove()};document.body.appendChild(i);i.click()}
function lerPlanilha(f){return new Promise(function(res,rej){var r=new FileReader();r.onload=function(){try{res(XLSX.read(r.result,{type:'array'}))}catch(e){rej(e)}};r.onerror=rej;r.readAsArrayBuffer(f)})}
function lerNotas(f){
  lerPlanilha(f).then(function(wb){
    var dados={},n=0;
    wb.SheetNames.forEach(function(sn){
      var m=/^(\d{2})-(\d{4})$/.exec(sn.trim());if(!m)return;var ym=m[2]+'-'+m[1];
      var rows=XLSX.utils.sheet_to_json(wb.Sheets[sn],{header:1,defval:null}),h=-1;
      for(var i=0;i<rows.length;i++)if(rows[i][0]==='Item Number'){h=i;break}
      if(h<0)return;var H=rows[h],idx=function(t){return H.findIndex(function(x){return String(x||'').trim().toLowerCase()===t})};
      var cM=idx('moms market qty'),cF=idx('fresh market qty'),cH=idx('hjm #51 qty'),cT=idx('mot 3 qty'),cV=idx('minivida qty');
      dados[ym]={};
      for(var j=h+1;j<rows.length;j++){var r=rows[j];if(!r[0]||String(r[0]).trim().toUpperCase()==='TOTAL')continue;
        var kk=key(r[0]),pv=dados[ym][kk]||{cod:String(r[0]).trim(),desc:String(r[1]||'').trim(),moms:0,fresh:0,hjm:0,mot3:0,minivida:0};
        pv.moms+=+r[cM]||0;pv.fresh+=+r[cF]||0;pv.hjm+=+r[cH]||0;pv.mot3+=+r[cT]||0;pv.minivida+=+r[cV]||0;dados[ym][kk]=pv;n++}
    });
    if(!n){faToast('Não encontrei itens. Use a planilha INVOICE_DETAILS com abas MM-AAAA.');return}
    /* SOMA com o que já existe no mês (não substitui). Itens com o mesmo código têm as quantidades somadas. */
    var updates={},meses=Object.keys(dados),CAMPOS=['moms','fresh','hjm','mot3','minivida'];
    return Promise.all(meses.map(function(ym){return FB('notas/'+ym).once('value').then(function(snap){
      var ex=snap.val()||{};
      Object.keys(dados[ym]).forEach(function(k){var a=dados[ym][k],b=ex[k],it=b?Object.assign({},b):{cod:a.cod,desc:a.desc};
        if(!it.desc)it.desc=a.desc;CAMPOS.forEach(function(c){it[c]=(+(b&&b[c])||0)+(+a[c]||0)});updates['notas/'+ym+'/'+k]=it});
    })})).then(function(){return FB('').update(updates)}).then(function(){FA.notas=null;faToast(n+' linhas de notas somadas ('+meses.length+' meses)');renderHomeTabFresh(FA.body)});
  }).catch(function(e){faToast('Erro ao ler a planilha: '+e.message)});
}
function perguntaPeriodo(){
  var md=document.createElement('div');md.className='fa-md';
  md.innerHTML='<div><h3 style="margin:0 0 6px">Importar vendas por item</h3><div style="font-size:13px;margin-bottom:8px"><b>De qual mês e ano é o relatório que você vai anexar?</b><br><span style="font-size:12px;color:#7a746b">Responda antes de escolher o arquivo. Valores em dólar (USD). Se já houver vendas desse mês e loja, elas serão substituídas.</span></div><div class="fa-row"><div><label class="fa-lb">Loja</label><select class="fa-in" id="fa-il"><option value="moms"'+(FA.loja==='moms'?' selected':'')+'>Moms Market</option><option value="fresh"'+(FA.loja==='fresh'?' selected':'')+'>Fresh Market</option></select></div><div><label class="fa-lb">Mês</label><select class="fa-in" id="fa-imm"><option value="">—</option>'+MN.map(function(n,i){return '<option value="'+String(i+1).padStart(2,'0')+'">'+n.charAt(0).toUpperCase()+n.slice(1)+'</option>'}).join('')+'</select></div><div><label class="fa-lb">Ano</label><select class="fa-in" id="fa-iaa"><option value="">—</option>'+[2024,2025,2026,2027,2028].map(function(a){return '<option>'+a+'</option>'}).join('')+'</select></div></div><div class="fa-row" style="margin-top:12px"><button class="fa-btn ok" id="fa-iok">Escolher arquivo e importar</button><button class="fa-btn g" id="fa-ic">Cancelar</button></div></div>';
  document.body.appendChild(md);document.getElementById('fa-ic').onclick=function(){md.remove()};
  document.getElementById('fa-iok').onclick=function(){var loja=document.getElementById('fa-il').value,mes=document.getElementById('fa-iaa').value+'-'+document.getElementById('fa-imm').value;
    if(!/^\d{4}-\d{2}$/.test(mes)){faToast('Informe o mês e o ano do relatório');return}
    md.remove();abrirArquivo(function(f){lerVendas(f,loja,mes,{mes:mes})})}
}
function pedirMes(f){
  var m=/(\d{4})(\d{2})(\d{2})-(\d{4})(\d{2})(\d{2})/.exec(f.name),ym=m?m[4]+'-'+m[5]:'';
  var md=document.createElement('div');md.className='fa-md';
  md.innerHTML='<div><h3 style="margin:0 0 6px">Importar vendas — '+esc(f.name)+'</h3><div style="font-size:13px;margin-bottom:8px"><b>De qual mês e ano é este relatório de vendas?</b><br><span style="font-size:12px;color:#7a746b">'+(m?'Sugeri pelo nome do arquivo — confira. ':'')+'Valores em dólar (USD). Se já houver vendas desse mês e loja, elas serão substituídas.</span></div><div class="fa-row"><div><label class="fa-lb">Loja</label><select class="fa-in" id="fa-il"><option value="moms"'+(FA.loja==='moms'?' selected':'')+'>Moms Market</option><option value="fresh"'+(FA.loja==='fresh'?' selected':'')+'>Fresh Market</option></select></div><div><label class="fa-lb">Mês e ano</label><input class="fa-in" type="month" id="fa-im" value="'+ym+'"></div></div><div class="fa-row" style="margin-top:12px"><button class="fa-btn ok" id="fa-iok">Importar</button><button class="fa-btn g" id="fa-ic">Cancelar</button></div></div>';
  document.body.appendChild(md);document.getElementById('fa-ic').onclick=function(){md.remove()};
  document.getElementById('fa-iok').onclick=function(){var loja=document.getElementById('fa-il').value,mes=document.getElementById('fa-im').value;if(!/^\d{4}-\d{2}$/.test(mes)){faToast('Informe o mês e o ano do relatório');return}md.remove();lerVendas(f,loja,mes,{mes:mes})}
}
function pedirMesOld(f){
  var m=/(\d{4})(\d{2})(\d{2})-(\d{4})(\d{2})(\d{2})/.exec(f.name),d1=m?m[1]+'-'+m[2]+'-'+m[3]:'',d2=m?m[4]+'-'+m[5]+'-'+m[6]:'';
  var md=document.createElement('div');md.className='fa-md';md.innerHTML='<div><h3 style="margin:0 0 6px">Importar vendas — '+esc(f.name)+'</h3><div style="font-size:13px;margin-bottom:8px"><b>De qual período é este relatório de vendas?</b><br><span style="font-size:12px;color:#7a746b">Informe a data inicial e a final do relatório'+(m?' (sugeri pelo nome do arquivo — confira)':'')+'. Valores em dólar (USD).</span></div><div class="fa-row"><div><label class="fa-lb">Loja</label><select class="fa-in" id="fa-il"><option value="moms"'+(FA.loja==='moms'?' selected':'')+'>Moms Market</option><option value="fresh"'+(FA.loja==='fresh'?' selected':'')+'>Fresh Market</option></select></div><div><label class="fa-lb">Data inicial</label><input class="fa-in" type="date" id="fa-id1" value="'+d1+'"></div><div><label class="fa-lb">Data final</label><input class="fa-in" type="date" id="fa-id2" value="'+d2+'"></div></div><div id="fa-iinfo" style="font-size:12px;color:#7a746b;margin-top:8px">O relatório será guardado no mês da data final. Se já houver vendas desse mês e loja, elas serão substituídas.</div><div class="fa-row" style="margin-top:12px"><button class="fa-btn ok" id="fa-iok">Importar</button><button class="fa-btn g" id="fa-ic">Cancelar</button></div></div>';
  document.body.appendChild(md);document.getElementById('fa-ic').onclick=function(){md.remove()};
  document.getElementById('fa-iok').onclick=function(){var loja=document.getElementById('fa-il').value,a=document.getElementById('fa-id1').value,b=document.getElementById('fa-id2').value;
    if(!a||!b){faToast('Informe a data inicial e a data final do relatório');return}
    if(b<a){faToast('A data final não pode ser anterior à inicial');return}
    var dias=Math.round((new Date(b)-new Date(a))/864e5)+1;
    if(dias>62&&!confirm('O período informado tem '+dias+' dias e será guardado como um único mês ('+b.slice(0,7)+'). Continuar?'))return;
    md.remove();lerVendas(f,loja,b.slice(0,7),{de:a,ate:b})}
}
function lerVendas(f,loja,mes,per){
  lerPlanilha(f).then(function(wb){
    var rows=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,defval:null}),h=-1;
    for(var i=0;i<rows.length;i++)if(String(rows[i][1]||'').toLowerCase()==='name'||String(rows[i][0]||'').toLowerCase()==='product id'){h=i;break}
    if(h<0){faToast('Formato não reconhecido. Esperado: Product ID, Name, Product Code, Price, Quantity Sold, Total Sold.');return}
    var H=rows[h].map(function(x){return String(x||'').trim().toLowerCase()}),ix=function(t){return H.indexOf(t)};
    var cI=ix('product id'),cN=ix('name'),cC=ix('product code'),cP=ix('price'),cQ=ix('quantity sold'),cT=ix('total sold'),o={},n=0,tot=0;
    for(var j=h+1;j<rows.length;j++){var r=rows[j];if(!r[cN])continue;var up=String(r[cC]==null?'':r[cC]).trim()||('id'+r[cI]);var k=key(up);
      var q=+r[cQ]||0,t=+r[cT]||0;if(o[k]){o[k].q+=q;o[k].t+=t}else o[k]={n:String(r[cN]).trim(),id:r[cI]==null?0:Math.round(r[cI]),p:+r[cP]||0,q:q,t:t};n++;tot+=t}
    return Promise.all([FB('vendas/'+loja+'/'+mes).once('value'),FB('vendasMeta/'+loja+'/'+mes).once('value')]).then(function(rs){
      var ex=rs[0].val(),mt=rs[1].val()||{},arqs=Array.isArray(mt.arquivos)?mt.arquivos.slice():(mt.arquivo?[mt.arquivo]:[]),soma=false;
      if(ex&&Object.keys(ex).length){
        soma=confirm('Já existem vendas de '+mes+' ('+LOJAS[loja]+').\n\nOK = SOMAR este arquivo ao que já está (use para o outro PDV do mesmo mês).\nCancelar = SUBSTITUIR tudo pelo arquivo novo.');
        if(soma&&arqs.indexOf(f.name)>=0){faToast('Este arquivo já foi somado neste mês ('+f.name+'). Importação cancelada.');return}
        if(soma){Object.keys(ex).forEach(function(k){var a=ex[k];if(o[k]){o[k].q+=+a.q||0;o[k].t+=+a.t||0;if(!o[k].id&&a.id)o[k].id=a.id;o[k].p=o[k].q?Math.round(o[k].t/o[k].q*100)/100:o[k].p}else o[k]=a})}
      }
      if(!soma)arqs=[];arqs.push(f.name);
      var tq=0,tt=0;Object.keys(o).forEach(function(k){tq+=+o[k].q||0;tt+=+o[k].t||0});
      return FB('vendasMeta/'+loja+'/'+mes).set({mes:mes,arquivo:f.name,arquivos:arqs,em:Date.now()}).then(function(){return FB('vendas/'+loja+'/'+mes).set(o)}).then(function(){FA.notas=null;FA.loja=loja;faToast((soma?'Somado: ':'')+n+' produtos do arquivo · mês agora com '+Object.keys(o).length+' produtos, '+num(tq)+' un., '+usd(tt)+' ('+LOJAS[loja]+', '+mes+')');renderHomeTabFresh(FA.body)})});
  }).catch(function(e){faToast('Erro ao ler a planilha: '+e.message)});
}
function salvaEmb(c,tipo,qtd){
  var o={tipo:tipo,qtd:tipo==='Unidade'?1:qtd};FA.emb=FA.emb||{};FA.emb[c]=o;FB('embalagem/'+c).set(o).catch(function(e){faToast('Erro ao salvar: '+e.message)});redraw();
}
function embLote(){
  var l=linhasExport();if(!l.length){faToast('Nenhum item na lista');return}
  var md=document.createElement('div');md.className='fa-md';
  md.innerHTML='<div><h3 style="margin:0 0 6px">Editar embalagem em lote</h3><div style="font-size:13px;margin-bottom:8px">Vale para <b>'+l.length+'</b> item(ns) '+(selCount()?'marcados':'da lista filtrada')+'. A venda é sempre em unidade: informe quantas unidades vêm em cada embalagem.</div><div class="fa-row"><div><label class="fa-lb">Comprado em</label><select class="fa-in" id="fe-t">'+TIPOS.map(function(t){return '<option>'+t+'</option>'}).join('')+'</select></div><div><label class="fa-lb">Unidades por embalagem</label><input class="fa-in" id="fe-q" type="number" min="1" value="1"></div></div><div class="fa-row" style="margin-top:12px"><button class="fa-btn ok" id="fe-ok">Aplicar</button><button class="fa-btn g" id="fe-c">Cancelar</button></div></div>';
  document.body.appendChild(md);
  md.querySelector('#fe-c').onclick=function(){md.remove()};
  md.querySelector('#fe-ok').onclick=function(){var t=md.querySelector('#fe-t').value,q=Math.max(1,Math.round(+md.querySelector('#fe-q').value)||1),u={};l.forEach(function(r){var o={tipo:t,qtd:t==='Unidade'?1:q};u[r.c]=o;(FA.emb=FA.emb||{})[r.c]=o});
    FB('embalagem').update(u).then(function(){md.remove();faToast(l.length+' item(ns) atualizados');redraw()})}
}
/* ---- vincular item da nota a produto das vendas ---- */
function produtosVendas(){var vs=(FA.vendas||{})[FA.loja]||{},o={};Object.keys(vs).forEach(function(m){Object.keys(vs[m]).forEach(function(u){var x=vs[m][u];if(!o[u])o[u]={upc:u,nome:x.n,q:0,t:0};o[u].q+=+x.q||0;o[u].t+=+x.t||0;o[u].nome=x.n})});return Object.keys(o).map(function(u){return o[u]})}
function ups(mp){var a=[];if(mp&&mp.upc)a.push({upc:mp.upc,nome:mp.nome||''});var m=(mp&&mp.mais)||[];if(!Array.isArray(m))m=Object.keys(m).map(function(k){return m[k]});m.forEach(function(x){if(x&&x.upc)a.push({upc:x.upc,nome:x.nome||''})});return a}
function mkMapa(l){if(!l.length)return null;var o={upc:l[0].upc,nome:l[0].nome};if(l.length>1)o.mais=l.slice(1).map(function(x){return {upc:x.upc,nome:x.nome}});return o}
function abrirVinculo(c){
  var r=FA.rows.filter(function(x){return x.c===c})[0];if(!r)return;
  var prods=produtosVendas(),atual=((FA.mapa||{})[FA.loja]||{})[c]||{},sel=ups(atual);
  var md=document.createElement('div');md.className='fa-md';
  md.innerHTML='<div><h3 style="margin:0 0 4px">Vincular item</h3><div style="font-size:13px"><b>'+esc(r.cod)+'</b> — '+esc(r.desc)+'</div><div style="font-size:12px;color:#7a746b;margin:4px 0 8px">Clique para marcar um ou mais produtos das vendas que correspondem a este item da nota (as quantidades vendidas são somadas). Depois clique em Salvar.</div><div id="fv-s" style="font-size:12px;margin-bottom:6px"></div>'+
  '<div class="fa-row"><div style="flex:2"><label class="fa-lb">Buscar produto nas vendas</label><input class="fa-in" id="fv-q" placeholder="digite parte do nome" value=""></div></div>'+
  '<div id="fv-l" style="max-height:34vh;overflow:auto;margin-top:8px;border:1px solid #eee;border-radius:10px"></div>'+
  '<div class="fa-row" style="margin-top:12px"><button class="fa-btn ok" id="fv-ok">Salvar vínculo</button><button class="fa-btn g" id="fv-se">Sem equivalente nas vendas</button>'+(atual.upc!=null?'<button class="fa-btn g" id="fv-rm">Remover vínculo</button>':'')+'<button class="fa-btn g" id="fv-c">Fechar</button></div></div>';
  document.body.appendChild(md);
  var lista=md.querySelector('#fv-l'),q=md.querySelector('#fv-q');
  function pinta(){var t=q.value.trim(),l=prods.map(function(p){return {p:p,s:t?(norm(p.nome).indexOf(norm(t))>=0?1+sim(r.desc,p.nome):0):sim(r.desc,p.nome)}}).filter(function(x){return t?x.s>0:x.s>0.3}).sort(function(a,b){return b.s-a.s}).slice(0,25);
    md.querySelector('#fv-s').innerHTML=sel.length?'Marcados: '+sel.map(function(x){return '<span class="fa-chip ok">'+esc(x.nome)+'</span>'}).join(' '):'<span style="color:#7a746b">Nenhum produto marcado.</span>';
    lista.innerHTML=l.map(function(x){var on=sel.some(function(s){return s.upc===x.p.upc});return '<div data-u="'+esc(x.p.upc)+'" style="padding:8px 10px;border-bottom:1px solid #f1f1f1;cursor:pointer;display:flex;justify-content:space-between;gap:8px'+(on?';background:#eef8f3':'')+'"><span>'+(on?'✔ ':'')+esc(x.p.nome)+'<br><span style="font-size:11px;color:#7a746b">'+esc(x.p.upc)+'</span></span><span style="font-size:11px;color:#7a746b;white-space:nowrap">'+num(x.p.q)+' un · '+usd(x.p.t)+(t?'':' · '+Math.round(Math.min(x.s,1)*100)+'%')+'</span></div>'}).join('')||'<div style="padding:12px;color:#7a746b;font-size:13px">'+(prods.length?'Nenhum produto parecido. Digite parte do nome.':'Importe as vendas desta loja primeiro.')+'</div>'}
  pinta();q.oninput=pinta;
  function salvar(o){FB('mapa/'+FA.loja+'/'+c).set(o).then(function(){((FA.mapa=FA.mapa||{})[FA.loja]=FA.mapa[FA.loja]||{})[c]=o;md.remove();renderHomeTabFresh(FA.body)})}
  lista.onclick=function(e){var d=e.target.closest('[data-u]');if(!d)return;var u=d.getAttribute('data-u'),p=prods.filter(function(x){return x.upc===u})[0],i=-1;
    sel.forEach(function(s,k){if(s.upc===u)i=k});if(i>=0)sel.splice(i,1);else sel.push({upc:u,nome:p.nome});pinta()};
  md.querySelector('#fv-ok').onclick=function(){if(!sel.length){faToast('Marque pelo menos um produto');return}salvar(mkMapa(sel))};
  md.querySelector('#fv-se').onclick=function(){salvar({upc:'',nome:''})};
  var rm=md.querySelector('#fv-rm');if(rm)rm.onclick=function(){FB('mapa/'+FA.loja+'/'+c).remove().then(function(){delete FA.mapa[FA.loja][c];md.remove();renderHomeTabFresh(FA.body)})};
  md.querySelector('#fv-c').onclick=function(){md.remove()};
}
/* ---- vincular produto de venda a item de nota/histórico ---- */
function abrirVinculoVenda(u){
  var p=(FA.vendTodos||{})[u];if(!p)return;
  var itens=FA.rows.slice(),mp=(FA.mapa||{})[FA.loja]||{};
  var md=document.createElement('div');md.className='fa-md';
  md.innerHTML='<div><h3 style="margin:0 0 4px">Vincular produto de venda</h3><div style="font-size:13px"><b>'+esc(p.nome)+'</b> · '+esc(p.upc)+'</div><div style="font-size:12px;color:#7a746b;margin:4px 0 8px">Escolha o item de compra (nota fiscal / histórico) que corresponde a este produto.</div>'+
  '<div class="fa-row"><div style="flex:2"><label class="fa-lb">Buscar item de compra (nome ou código)</label><input class="fa-in" id="fw-q" placeholder="ex.: BC02 ou cheerios"></div></div>'+
  '<div id="fw-l" style="max-height:38vh;overflow:auto;margin-top:8px;border:1px solid #eee;border-radius:10px"></div>'+
  '<div class="fa-row" style="margin-top:12px"><button class="fa-btn g" id="fw-c">Fechar</button></div></div>';
  document.body.appendChild(md);
  var lista=md.querySelector('#fw-l'),q=md.querySelector('#fw-q');
  function pinta(){var t=norm(q.value.trim());
    var l=itens.map(function(r){var s=t?((norm(r.cod+' '+r.desc).indexOf(t)>=0)?1+sim(p.nome,r.desc):0):sim(p.nome,r.desc);return {r:r,s:s}}).filter(function(x){return t?x.s>0:x.s>0.25}).sort(function(a,b){return b.s-a.s}).slice(0,40);
    lista.innerHTML=l.map(function(x){var r=x.r,L=ups(mp[r.c]),sel=L.some(function(s){return s.upc===u}),out=L.filter(function(s){return s.upc!==u});return '<div data-c="'+esc(r.c)+'" style="padding:8px 10px;border-bottom:1px solid #f1f1f1;cursor:pointer;display:flex;justify-content:space-between;gap:8px'+(sel?';background:#eef8f3':'')+'"><span><b>'+esc(r.cod)+'</b> — '+esc(r.desc)+(out.length?'<br><span style="font-size:11px;color:#7a746b">já vinculado a: '+esc(out.map(function(s){return s.nome}).join(' + '))+' (este será somado)</span>':'')+'</span><span style="font-size:11px;color:#127455;white-space:nowrap">'+(sel?'✔ vinculado · clique para desfazer':'')+'</span></div>'}).join('')||'<div style="padding:12px;color:#7a746b;font-size:13px">Digite parte do nome ou do código do item de compra.</div>'}
  pinta();q.oninput=pinta;
  lista.onclick=function(e){var d=e.target.closest('[data-c]');if(!d)return;var c=d.getAttribute('data-c'),L=ups(mp[c]),has=L.some(function(s){return s.upc===u});
    L=has?L.filter(function(s){return s.upc!==u}):L.concat([{upc:u,nome:p.nome}]);var o=mkMapa(L);
    var ref=FB('mapa/'+FA.loja+'/'+c),pr=o?ref.set(o):ref.remove();
    pr.then(function(){var M=((FA.mapa=FA.mapa||{})[FA.loja]=FA.mapa[FA.loja]||{});if(o)M[c]=o;else delete M[c];md.remove();faToast(has?'Vínculo desfeito':'Vinculado');renderHomeTabFresh(FA.body)})};
  md.querySelector('#fw-c').onclick=function(){md.remove()};
}
/* ---- relatório de auditoria: mensal + anual + total (compra x venda x diferença) ---- */
function gerarAuditoria(){
  if(!FA.notas){faToast('Carregando dados…');return}
  var de0=FA.de,ate0=FA.ate,nome=LOJAS[FA.loja],ms=[],snaps={};
  mesesNotas().concat(mesesVendas()).forEach(function(m){if(ms.indexOf(m)<0)ms.push(m)});ms.sort();
  if(!ms.length){faToast('Sem dados para o relatório');return}
  var anos=[];ms.forEach(function(m){var y=m.slice(0,4);if(anos.indexOf(y)<0)anos.push(y)});
  function snap(de,ate){FA.de=de;FA.ate=ate;calcular();var vu=0,k,cu=0,vl=0,vlu=0,dif=0;
    for(k in FA.vendTodos)vu+=FA.vendTodos[k].q;
    FA.rows.forEach(function(r){cu+=r.un;if(r.vq!=null){vl+=r.vq;vlu+=r.vt;dif+=r.dif}});
    return {rows:FA.rows.slice(),sem:FA.semItem.slice(),cu:cu,vu:vu,usd:FA.vendaTotal,vl:vl,dif:dif}}
  function aoa(titulo,s){
    var a=[['Auditoria de compras x vendas — '+nome],[titulo],['Quantidades em unidades · vendas em USD · diferença = comprado − vendido (positivo: entrou mais do que vendeu)'],[],
      ['Código','Item (nota fiscal)','Unidade de medida','Qtd comprada (embalagens)','Unid. por embalagem','Total comprado (unidades)','Produto vendido (vinculado)','Qtd vendida (unidades)','Venda (USD)','Diferença (unidades)']];
    var tv=0,tu=0,td=0;
    s.rows.forEach(function(r){a.push([r.cod,r.desc,r.tipo==='Unidade'?'Unidade':r.tipo+' c/ '+r.unid+' un.',r.q,r.unid,r.un,r.semEq?'(sem equivalente)':r.pn,r.vq==null?'':r.vq,r.vt==null?'':r.vt,r.dif==null?'':r.dif]);if(r.vq!=null){tv+=r.vq;tu+=r.vt;td+=r.dif}});
    a.push(['','TOTAL DOS ITENS COM COMPRA','','','',s.cu,'',tv,Math.round(tu*100)/100,td]);
    a.push([],['RESUMO'],['Total comprado (unidades)',s.cu],['Total vendido — todos os produtos (unidades)',s.vu],['Total vendido — todos os produtos (USD)',Math.round(s.usd*100)/100],['Diferença geral (comprado − vendido, unidades)',s.cu-s.vu],['Vendido dos itens vinculados (unidades)',s.vl],['Diferença dos itens vinculados (unidades)',s.dif]);
    a.push([],['Vendas sem item de compra ('+s.sem.length+')'],['Produto','Código de barras','','','','','','Qtd vendida (unidades)','Venda (USD)']);
    s.sem.forEach(function(v){a.push([v.nome,v.upc,'','','','','',v.q,Math.round(v.t*100)/100])});
    return a}
  function sheet(wb,name,data){var ws=XLSX.utils.aoa_to_sheet(data);ws['!cols']=[{wch:14},{wch:46},{wch:20},{wch:14},{wch:12},{wch:14},{wch:40},{wch:14},{wch:12},{wch:14}];XLSX.utils.book_append_sheet(wb,ws,name.slice(0,31))}
  try{
    anos.forEach(function(y){snaps['Y'+y]=snap(y+'-01',y+'-12')});
    snaps.T=snap('','');
    ms.forEach(function(m){snaps[m]=snap(m,m)});
    var wb=XLSX.utils.book_new(),res=[['Auditoria de compras x vendas — '+nome],['Resumo por período · unidades · vendas em USD'],[],['Período','Total comprado (unidades)','Total vendido (unidades)','Diferença (comprado − vendido)','Total vendido (USD)','Vendido dos itens vinculados (unidades)','Diferença dos itens vinculados']];
    function lin(t,s){res.push([t,s.cu,s.vu,s.cu-s.vu,Math.round(s.usd*100)/100,s.vl,s.dif])}
    ms.forEach(function(m){lin(MN[+m.slice(5)-1]+'/'+m.slice(0,4),snaps[m])});
    res.push([]);anos.forEach(function(y){lin('TOTAL '+y,snaps['Y'+y])});lin('TOTAL GERAL',snaps.T);
    sheet(wb,'Resumo',res);sheet(wb,'Total geral',aoa('Total geral — '+ms[0]+' a '+ms[ms.length-1],snaps.T));
    anos.forEach(function(y){sheet(wb,'Anual '+y,aoa('Total anual '+y,snaps['Y'+y]))});
    ms.forEach(function(m){sheet(wb,m.slice(5)+'-'+m.slice(0,4),aoa('Mês '+m.slice(5)+'/'+m.slice(0,4),snaps[m]))});
    XLSX.writeFile(wb,'Auditoria_'+nome.replace(/\s/g,'_')+'_'+ms[0]+'_a_'+ms[ms.length-1]+'.xlsx');
    faToast('Relatório de auditoria gerado — '+nome);
  }catch(e){faToast('Erro ao gerar relatório: '+e.message)}
  finally{FA.de=de0;FA.ate=ate0;calcular()}
}
/* ---- relatórios ---- */
function periodoTxt(){var p=per();return (p[0]||(FA.nm&&FA.nm[0])||'início')+' a '+(p[1]||(FA.nm&&FA.nm[FA.nm.length-1])||'fim')}
function gerarXls(){
  var l=linhasExport();if(!l.length){faToast('Nada para exportar');return}
  var aoa=[['Fresh Auditoria — '+LOJAS[FA.loja],'Período: '+periodoTxt(),'Vendas em USD'],[],['Código','Item (nota fiscal)','Qtd na nota (total)'].concat(mcols().map(mlab),['Comprado em','Unid. por embalagem','Total em unidades','Produto nas vendas','Código de barras','Qtd vendida','Venda (USD)','Diferença (unid.)'])];
  l.forEach(function(r){aoa.push([r.cod,r.desc,r.q].concat(mcols().map(function(m){return r.mm&&r.mm[m]!=null?r.mm[m]:''}),[r.tipo,r.unid,r.un,r.semEq?'(sem equivalente)':r.pn,r.upc,r.vq==null?'':r.vq,r.vt==null?'':r.vt,r.dif==null?'':r.dif]))});
  var ws=XLSX.utils.aoa_to_sheet(aoa);ws['!cols']=[{wch:10},{wch:42},{wch:9},{wch:11},{wch:12},{wch:14},{wch:38},{wch:16},{wch:11},{wch:12},{wch:14}];
  var wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Itens');XLSX.writeFile(wb,'Fresh_Auditoria_'+LOJAS[FA.loja].replace(/\s/g,'_')+'_'+(FA.de||'todos')+'.xlsx');
}
function gerarPdf(){
  var l=linhasExport();if(!l.length){faToast('Nada para exportar');return}
  var doc=new jspdf.jsPDF('l','mm','a4');doc.setFontSize(15);doc.text('Fresh Auditoria — '+LOJAS[FA.loja],14,14);doc.setFontSize(9);doc.text('Período: '+periodoTxt()+'   ·   Vendas em dólar (USD)   ·   '+l.length+' item(ns)',14,20);
  var tv=l.reduce(function(s,r){return s+(r.vt||0)},0),td=l.reduce(function(s,r){return s+(r.dif||0)},0);
  doc.autoTable({startY:25,head:[['Cód.','Item (nota fiscal)','Qtd nota','Embalagem','Unid. total','Produto nas vendas','Qtd vend.','Venda (USD)','Diferença']],body:l.map(function(r){return [r.cod,r.desc,num(r.q),r.tipo+(r.tipo==='Unidade'?'':' × '+r.unid),num(r.un),r.semEq?'(sem equivalente)':(r.pn||'— sem vínculo —'),r.vq==null?'':num(r.vq),r.vt==null?'':usd(r.vt),r.dif==null?'':num(r.dif)]}),
    foot:[['','Total','','','','','',usd(tv),num(td)]],styles:{fontSize:7.5,cellPadding:1.5},headStyles:{fillColor:[27,26,25]},footStyles:{fillColor:[240,236,228],textColor:20},columnStyles:{0:{cellWidth:16},2:{halign:'right'},3:{halign:'right'},4:{halign:'right'},6:{halign:'right'},7:{halign:'right'},8:{halign:'right'}}});
  doc.save('Fresh_Auditoria_'+LOJAS[FA.loja].replace(/\s/g,'_')+'_'+(FA.de||'todos')+'.pdf');
}
function gerarPdfNeg(){
  if(!FA.rows||!FA.rows.length){faToast('Sem dados para o relatório');return}
  var neg=FA.rows.filter(function(r){return r.dif!=null&&r.dif<0}).sort(function(a,b){return a.dif-b.dif});
  var sem=(FA.semItem||[]).slice().sort(function(a,b){return b.t-a.t});
  var sn=neg.reduce(function(s,r){return s+r.dif},0),ss=sem.reduce(function(s,v){return s+v.q},0),su=sem.reduce(function(s,v){return s+v.t},0);
  var doc=new jspdf.jsPDF('l','mm','a4'),nome=LOJAS[FA.loja];doc.setFont('helvetica','normal');doc.setTextColor(0);
  doc.setFontSize(18);doc.setFont('helvetica','bold');doc.text('Relatório de itens negativos — '+nome,10,12);doc.setFont('helvetica','normal');doc.setFontSize(9);
  var l1=doc.splitTextToSize('Período: '+periodoTxt()+' · Negativo = vendeu mais do que comprou (diferença = comprado − vendido, em unidades). Parte 1: itens da nota com vínculo de venda. Parte 2: produtos vendidos sem nenhum item de compra (comprado = 0, diferença = −vendido).',277);doc.text(l1,10,18);
  var y=18+l1.length*4+1;doc.setFontSize(9);
  var l2=doc.splitTextToSize('Resumo: '+neg.length+' itens da nota com diferença negativa (soma '+num(sn)+' un.) · '+sem.length+' produtos vendidos sem item na nota ('+num(ss)+' un., '+usd(su)+'). Total de unidades negativas: '+num(sn-ss)+'.',277);doc.setFont('helvetica','bold');doc.text(l2,10,y);doc.setFont('helvetica','normal');
  y+=l2.length*4+3;doc.setFontSize(11.5);doc.setFont('helvetica','bold');doc.text('Parte 1 — Itens da nota com diferença negativa ('+neg.length+')',10,y);doc.setFont('helvetica','normal');
  var NUM1={3:1,5:1,6:1,7:1},NUM2={2:1,3:1,4:1,5:1};var st={font:'helvetica',fontSize:8,cellPadding:1.6,overflow:'linebreak',textColor:[0,0,0],lineColor:[225,225,225],lineWidth:0.1},hs={fillColor:[30,41,59],textColor:255,fontStyle:'bold',fontSize:8};function bn(M){return function(d){if(d.section==='body'&&M[d.column.index]){d.cell.styles.fontStyle='bold';d.cell.styles.textColor=[0,0,0];d.cell.styles.fontSize=8.5}}}
  doc.autoTable({startY:y+2,margin:{left:10,right:10,top:10,bottom:10},head:[['Cód.','Item (nota fiscal)','Embalagem','Comprado (un.)','Produto vendido (vinculado)','Vendido (un.)','Venda (USD)','Diferença']],
    body:neg.map(function(r){return [r.cod,r.desc,r.tipo+(r.tipo==='Unidade'?'':' × '+r.unid),num(r.un),r.pn||'',num(r.vq),usd(r.vt),num(r.dif)]}),
    styles:st,headStyles:hs,alternateRowStyles:{fillColor:[244,246,250]},didParseCell:bn(NUM1),columnStyles:{0:{cellWidth:30},1:{cellWidth:62},2:{cellWidth:24},3:{halign:'right',cellWidth:20},4:{cellWidth:62},5:{halign:'right',cellWidth:20},6:{halign:'right',cellWidth:24},7:{halign:'right',cellWidth:20}}});
  var y2=doc.lastAutoTable.finalY+8;if(y2>185){doc.addPage();y2=14}
  doc.setFontSize(11.5);doc.setFont('helvetica','bold');doc.text('Parte 2 — Vendas sem item na nota ('+sem.length+') — ordenado por valor vendido',10,y2);doc.setFont('helvetica','normal');
  doc.autoTable({startY:y2+2,margin:{left:10,right:10,top:10,bottom:10},head:[['Produto vendido','Código de barras','Comprado (un.)','Vendido (un.)','Venda (USD)','Diferença']],
    body:sem.map(function(v){return [v.nome,String(v.upc),'0',num(v.q),usd(v.t),'-'+num(v.q)]}),
    styles:st,headStyles:hs,alternateRowStyles:{fillColor:[244,246,250]},didParseCell:bn(NUM2),columnStyles:{1:{cellWidth:36},2:{halign:'right',cellWidth:26},3:{halign:'right',cellWidth:26},4:{halign:'right',cellWidth:30},5:{halign:'right',cellWidth:26}}});
  doc.save('Negativos_'+nome.replace(/\s/g,'_')+'_'+((FA.de||'todos'))+'.pdf');faToast('PDF dos negativos gerado — '+nome);
}

/* ---- Relatório mensal por produto (itens marcados em "Selecionar produtos") ---- */
function prodBlocos(){
  var vs=(FA.vendas||{})[FA.loja]||{},sel=FA.rows.filter(function(r){return FA.sel[r.c]}),par={};
  function f(x){while(par[x]!==x)x=par[x]=par[par[x]];return x}
  function nodo(x){if(!par[x])par[x]=x}
  function une(a,b){nodo(a);nodo(b);var x=f(a),y=f(b);if(x!==y)par[y]=x}
  sel.forEach(function(r){nodo('r:'+r.c);(r.ups||[]).forEach(function(u){une('r:'+r.c,'u:'+u.upc)})});
  var G={},usados={};
  sel.forEach(function(r){var k=f('r:'+r.c);G[k]=G[k]||{rows:[],upcs:{}};G[k].rows.push(r);(r.ups||[]).forEach(function(u){G[k].upcs[u.upc]=u.nome||'';usados[u.upc]=1})});
  var pv=produtosVendas(),nomeV={};pv.forEach(function(p){nomeV[p.upc]=p.nome});
  var out=Object.keys(G).map(function(k){return G[k]});
  Object.keys(FA.selV||{}).filter(function(u){return FA.selV[u]&&!usados[u]}).forEach(function(u){var o={rows:[],upcs:{}};o.upcs[u]=nomeV[u]||'';out.push(o)});
  var pp=per(),de=pp[0],ate=pp[1],any={};
  out.forEach(function(g){
    g.comp={};g.q={};g.t={};
    g.rows.forEach(function(r){Object.keys(r.mm||{}).forEach(function(m){if((de&&m<de)||(ate&&m>ate))return;var v=(+r.mm[m]||0)*(+r.unid||1);if(v){g.comp[m]=(g.comp[m]||0)+v;any[m]=1}})});
    Object.keys(g.upcs).forEach(function(u){Object.keys(vs).forEach(function(m){if((de&&m<de)||(ate&&m>ate))return;var x=vs[m][u];if(x){g.q[m]=(g.q[m]||0)+(+x.q||0);g.t[m]=(g.t[m]||0)+(+x.t||0);if(+x.q||+x.t)any[m]=1}})});
    var nv=[];Object.keys(g.upcs).forEach(function(u){var n=g.upcs[u]||nomeV[u];if(n&&nv.indexOf(n)<0)nv.push(n)});g.nv=nv;
    g.nc=g.rows.map(function(r){return r.desc});
    g.tc=0;g.tq=0;g.tt=0;Object.keys(g.comp).forEach(function(m){g.tc+=g.comp[m]});Object.keys(g.q).forEach(function(m){g.tq+=g.q[m]});Object.keys(g.t).forEach(function(m){g.tt+=g.t[m]});
  });
  var ks=Object.keys(any).sort(),ms=[];
  if(ks.length){var y=+ks[0].slice(0,4),mo=+ks[0].slice(5),ye=+ks[ks.length-1].slice(0,4),me=+ks[ks.length-1].slice(5);while(y<ye||(y===ye&&mo<=me)){ms.push(y+'-'+String(mo).padStart(2,'0'));mo++;if(mo>12){mo=1;y++}}}
  return {blocos:out,ms:ms};
}
function gerarPdfProd(){
  if(!FA.rows||!FA.rows.length){faToast('Sem dados carregados');return}
  var B=prodBlocos();if(!B.blocos.length){faToast('Marque ao menos 1 produto em "Selecionar produtos"');return}
  var ms=B.ms,nome=LOJAS[FA.loja],doc=new jspdf.jsPDF('l','mm','a4');doc.setTextColor(0);
  var st={font:'helvetica',fontSize:8,cellPadding:1.6,overflow:'linebreak',textColor:[0,0,0],lineColor:[225,225,225],lineWidth:0.1},hs={fillColor:[30,41,59],textColor:255,fontStyle:'bold',fontSize:8};
  doc.setFont('helvetica','bold');doc.setFontSize(16);doc.text('Relatório por produto — compras × vendas — '+nome,10,12);doc.setFont('helvetica','normal');doc.setFontSize(9);
  var l1=doc.splitTextToSize('Período: '+(ms.length?mlab(ms[0])+' a '+mlab(ms[ms.length-1]):'sem movimento')+' · Unidades (compra = qtd × embalagem; vendas = PDV por código de barras) · Diferença = comprado − vendido (negativo = vendeu mais do que há compra registrada).',277);doc.text(l1,10,18);
  var y=18+l1.length*4+2,TC=0,TQ=0,TT=0;
  B.blocos.forEach(function(g){TC+=g.tc;TQ+=g.tq;TT+=g.tt});
  var neg={2:1,3:1,4:1,5:1};
  doc.autoTable({startY:y,margin:{left:10,right:10,top:10,bottom:12},head:[['Produto (compra) | Venda PDV','Comprado','Vendido','Diferença','Venda US$']],
    body:B.blocos.map(function(g){return [(g.nc.join(' + ')||'sem item de compra')+'  |  '+(g.nv.join(' + ')||'sem venda vinculada'),num(g.tc),num(g.tq),num(g.tc-g.tq),usd(g.tt)]}).concat([['TOTAL',num(TC),num(TQ),num(TC-TQ),usd(TT)]]),
    styles:st,headStyles:hs,alternateRowStyles:{fillColor:[244,246,250]},columnStyles:{0:{cellWidth:157},1:{halign:'right',cellWidth:25},2:{halign:'right',cellWidth:25},3:{halign:'right',cellWidth:25},4:{halign:'right',cellWidth:35}},
    didParseCell:function(d){if(d.section==='body'&&d.column.index>0){d.cell.styles.fontStyle='bold';d.cell.styles.textColor=(d.column.index===3&&/^-/.test(String(d.cell.raw)))?[185,28,28]:[0,0,0]}}});
  if(ms.length){
    doc.addPage();y=12;doc.setFont('helvetica','bold');doc.setFontSize(13);doc.text('Detalhe mensal — '+nome,10,y);y+=4;
    var n=ms.length,cw=Math.max(8,Math.min(14,(277-26-16)/n)),fs=n>14?6.5:7.5;
    B.blocos.forEach(function(g){
      var tit=doc.splitTextToSize((g.nc.join(' + ')||'sem item de compra')+'   |   Venda PDV: '+(g.nv.join(' + ')||'sem venda vinculada'),277);
      if(y+tit.length*4+34>196){doc.addPage();y=12}
      doc.setFont('helvetica','bold');doc.setFontSize(9);doc.setTextColor(0);doc.text(tit,10,y+4);y+=tit.length*4+5;
      var dif=function(m){return (g.comp[m]||0)-(g.q[m]||0)},cs={0:{cellWidth:26,fontStyle:'bold'}};
      for(var i=1;i<=n;i++)cs[i]={halign:'right',cellWidth:cw};cs[n+1]={halign:'right',cellWidth:16,fontStyle:'bold'};
      doc.autoTable({startY:y,margin:{left:10,right:10,top:10,bottom:12},head:[[''].concat(ms.map(mlab),['Total'])],
        body:[['Comprado'].concat(ms.map(function(m){return g.comp[m]?num(g.comp[m]):''}),[num(g.tc)]),['Vendido'].concat(ms.map(function(m){return g.q[m]?num(g.q[m]):''}),[num(g.tq)]),['Diferença'].concat(ms.map(function(m){return (g.comp[m]||g.q[m])?num(dif(m)):''}),[num(g.tc-g.tq)]),['Venda US$'].concat(ms.map(function(m){return g.t[m]?usd(g.t[m]).replace(/\.\d+$/,''):''}),[usd(g.tt).replace(/\.\d+$/,'')])],
        styles:{font:'helvetica',fontSize:fs,cellPadding:1.2,textColor:[0,0,0],lineColor:[225,225,225],lineWidth:0.1,fontStyle:'bold'},headStyles:{fillColor:[30,41,59],textColor:255,fontStyle:'bold',fontSize:fs},columnStyles:cs,
        didParseCell:function(d){if(d.section==='body'){d.cell.styles.textColor=[0,0,0];if(d.row.index===3)d.cell.styles.fontStyle='normal';if(d.row.index===2&&/^-/.test(String(d.cell.raw)))d.cell.styles.textColor=[185,28,28]}}});
      y=doc.lastAutoTable.finalY+8;
    });
  }
  var np=doc.internal.getNumberOfPages();for(var p=1;p<=np;p++){doc.setPage(p);doc.setFont('helvetica','normal');doc.setFontSize(7);doc.setTextColor(0);doc.text('Masha Group — Auditoria '+nome,10,205);doc.text('Página '+p+' de '+np,287,205,{align:'right'})}
  doc.save('Relatorio_por_produto_'+nome.replace(/\s/g,'_')+'.pdf');faToast('Relatório gerado — '+B.blocos.length+' produto(s)');
}
})();

/* ---- Menu lateral recolhível (modo computador) ---- */
(function(){
  if(window.__sideMinInit)return;window.__sideMinInit=1;
  function init(){
    var st=document.createElement('style');
    st.textContent='#side-tg{display:none;position:fixed;top:24px;left:235px;width:26px;height:26px;border-radius:50%;border:1px solid rgba(0,0,0,.18);background:#fff;color:#2f3e36;font-size:15px;line-height:1;cursor:pointer;z-index:40;align-items:center;justify-content:center;box-shadow:0 1px 4px rgba(0,0,0,.2);padding:0;transition:left .2s}'+
    'body.desk:not(.no-side) #side-tg{display:flex}'+
    'body.desk #side,body.desk #app{transition:width .2s,padding-left .2s}'+
    'body.desk.side-min #side-tg{left:55px}'+
    'body.desk.side-min #side{width:68px;padding-left:8px;padding-right:8px;overflow-x:hidden}'+
    'body.desk.side-min #app{padding-left:68px}'+
    'body.desk.side-min #side .side-it{font-size:0;gap:0;justify-content:center;padding-left:0;padding-right:0}'+
    'body.desk.side-min #side .side-ic{font-size:20px;width:auto}'+
    'body.desk.side-min #side .side-brand{justify-content:center;padding-left:0;padding-right:0}'+
    'body.desk.side-min #side .side-brand>*:not(:first-child){display:none}'+
    'body.desk.side-min #side .side-unit{display:none}';
    document.head.appendChild(st);
    var b=document.createElement('button');b.id='side-tg';b.type='button';document.body.appendChild(b);
    function titles(){var s=document.getElementById('side');if(!s)return;s.querySelectorAll('.side-it').forEach(function(x){var t=(x.textContent||'').replace(/^[^\wÀ-ú]+/,'').trim();if(t)x.title=t})}
    function apply(min){document.body.classList.toggle('side-min',!!min);b.textContent=min?'›':'‹';b.title=min?'Expandir menu':'Recolher menu';b.setAttribute('aria-label',b.title);titles()}
    var min=false;try{min=localStorage.getItem('msh_side_min')==='1'}catch(e){}
    apply(min);
    b.onclick=function(){min=!document.body.classList.contains('side-min');try{localStorage.setItem('msh_side_min',min?'1':'0')}catch(e){}apply(min)};
    var s=document.getElementById('side');if(s&&window.MutationObserver)new MutationObserver(titles).observe(s,{childList:true,subtree:true});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
