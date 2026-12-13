// PlayVault MVP – SPA em JS puro, persistência em localStorage
const $=s=>document.querySelector(s), K='pv_';
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(K+k))??d}catch{return d}};
const save=(k,v)=>localStorage.setItem(K+k,JSON.stringify(v));
const CATALOG=[
 {id:1,t:'Star Drifter',g:'Ação',p:79.9,age:12,e:'🚀',c:'#1d3b6f',syn:'Aventura espacial de tiroteio e exploração.',lang:'PT, EN',eds:[{n:'Deluxe',p:119.9}]},
 {id:2,t:'Mystic Realms',g:'RPG',p:129.9,age:14,e:'🐉',c:'#5b2a6f',syn:'RPG de fantasia com mundo aberto.',lang:'PT, EN, ES',eds:[{n:'Colecionador',p:199.9}]},
 {id:3,t:'Kart Heroes',g:'Corrida',p:59.9,age:0,e:'🏎️',c:'#6f4a1d',syn:'Corridas divertidas para toda a família.',lang:'PT, EN',eds:[]},
 {id:4,t:'Dark Alley',g:'Ação',p:99.9,age:18,e:'🔪',c:'#3a1d1d',syn:'Thriller urbano com conteúdo adulto.',lang:'EN',eds:[]},
 {id:5,t:'Farm Valley',g:'Simulação',p:39.9,age:0,e:'🌾',c:'#2a5a2a',syn:'Cultive, colha e construa sua fazenda.',lang:'PT, EN',eds:[]},
 {id:6,t:'Puzzle Tower',g:'Puzzle',p:19.9,age:0,e:'🧩',c:'#1d5a5a',syn:'Quebra-cabeças desafiadores em 100 fases.',lang:'PT',eds:[]},
 {id:7,t:'Blade Arena',g:'Luta',p:89.9,age:16,e:'⚔️',c:'#6f1d3a',syn:'Luta competitiva online.',lang:'PT, EN',eds:[]},
 {id:8,t:'Goal Legends',g:'Esporte',p:149.9,age:0,e:'⚽',c:'#1d6f3a',syn:'Futebol com elencos atualizados.',lang:'PT, EN',eds:[]}
];
let S={view:'store',gid:null,genre:'Todos',timer:null};
const user=()=>load('users',[]).find(u=>u.email===load('session'));
const upd=u=>{const a=load('users',[]).map(x=>x.email===u.email?u:x);save('users',a)};
const fmt=n=>'R$ '+n.toFixed(2).replace('.',',');
const age=d=>{const b=new Date(d),n=new Date();let a=n.getFullYear()-b.getFullYear();if(n<new Date(n.getFullYear(),b.getMonth(),b.getDate()))a--;return a};
function toast(m){const t=$('#toast');t.textContent=m;t.style.display='block';setTimeout(()=>t.style.display='none',3000)}
function go(v,id){clearInterval(S.timer);S.view=v;S.gid=id??null;render()}
const owned=(u,id)=>u.library.find(l=>l.id===id);

function header(){
 const u=user();
 $('#top').innerHTML=`<span class="logo">🎮 PlayVault</span><nav>
 <button class="${S.view==='store'?'on':''}" onclick="go('store')">Loja</button>
 ${u?`<button onclick="go('library')">Biblioteca</button><button onclick="go('cart')">Carrinho (${u.cart.length})</button><button onclick="go('history')">Histórico</button><button onclick="go('profile')">Perfil</button>
 <button class="sec" onclick="logout()">Sair (${u.online})</button>`:`<button onclick="go('login')">Entrar</button><button onclick="go('register')">Cadastrar</button>`}</nav>`;
}
function logout(){localStorage.removeItem(K+'session');go('store')}

// ---- Autenticação (RF01) ----
function viewRegister(){return `<div class="card form"><h2>Criar conta</h2>
 <input id="rn" placeholder="Nome real"><input id="on" placeholder="Nome online"><input id="em" type="email" placeholder="E-mail">
 <input id="pw" type="password" placeholder="Senha (mín. 6)"><label class="mut">Data de nascimento</label><input id="bd" type="date">
 <details><summary class="mut">Dados bancários (opcional)</summary><input id="cc" placeholder="Número do cartão (simulado)"></details><br>
 <button onclick="register()">Cadastrar</button></div>`}
function register(){
 const r={name:$('#rn').value.trim(),online:$('#on').value.trim(),email:$('#em').value.trim().toLowerCase(),pw:$('#pw').value,bd:$('#bd').value,card:$('#cc').value.trim()};
 if(!r.name||!r.online||!/\S+@\S+\.\S+/.test(r.email)||r.pw.length<6||!r.bd)return toast('Preencha todos os campos obrigatórios corretamente.');
 const us=load('users',[]);if(us.some(u=>u.email===r.email))return toast('E-mail já cadastrado.');
 us.push({...r,status:'Online',cart:[],library:[],orders:[],reviews:[],verified:[]});save('users',us);toast('Conta criada! Faça login.');go('login')}
function viewLogin(){return `<div class="card form"><h2>Entrar</h2><input id="em" type="email" placeholder="E-mail"><input id="pw" type="password" placeholder="Senha"><button onclick="login()">Continuar</button></div>`}
let pending=null;
function login(){
 const u=load('users',[]).find(x=>x.email===$('#em').value.trim().toLowerCase()&&x.pw===$('#pw').value);
 if(!u)return toast('E-mail ou senha incorretos.');
 pending={email:u.email,code:String(Math.floor(1000+Math.random()*9000))};
 $('#app').innerHTML=`<div class="card form"><h2>Confirmação por e-mail</h2><p class="mut">E-mail simulado enviado a ${u.email}.<br>Seu código: <b>${pending.code}</b></p><input id="cd" placeholder="Código de 4 dígitos"><button onclick="confirmLogin()">Confirmar</button></div>`}
function confirmLogin(){if($('#cd').value!==pending.code)return toast('Código inválido.');save('session',pending.email);toast('Bem-vindo!');go('store')}

// ---- Loja ----
function viewStore(){
 const gs=['Todos',...new Set(CATALOG.map(g=>g.g))];
 return `<h2>Loja</h2><p>${gs.map(g=>`<button class="${S.genre===g?'':'sec'}" onclick="S.genre='${g}';render()">${g}</button>`).join(' ')}</p>
 <div class="grid">${CATALOG.filter(g=>S.genre==='Todos'||g.g===S.genre).map(g=>`<div class="card game" onclick="go('game',${g.id})"><div class="cover" style="background:${g.c}">${g.e}</div><b>${g.t}</b><br><span class="tag">${g.g}</span><span class="tag ${g.age>=14?'age':''}">${g.age?g.age+'+':'Livre'}</span><br><span class="price">${fmt(g.p)}</span></div>`).join('')}</div>`}
const avg=id=>{const r=load('users',[]).flatMap(u=>u.reviews.filter(x=>x.id===id));return r.length?(r.reduce((s,x)=>s+x.n,0)/r.length).toFixed(1):'—'};
function viewGame(){
 const g=CATALOG.find(x=>x.id===S.gid),u=user();
 if(g.age>0&&u){ if(age(u.bd)<g.age&&!u.verified.includes(g.id)) return ageGate(g,u)}
 else if(g.age>0&&!u) return `<div class="card">Faça login para ver jogos com classificação ${g.age}+.</div>`;
 const revs=load('users',[]).flatMap(x=>x.reviews.filter(r=>r.id===g.id).map(r=>({...r,by:x.online,email:x.email})));
 const own=u&&owned(u,g.id);
 return `<button class="sec" onclick="go('store')">← Voltar</button><div class="row" style="margin-top:12px"><div>
 <div class="cover card" style="background:${g.c};height:220px;font-size:5rem">${g.e}</div>
 ${own?'<p class="price">✔ Jogo na sua biblioteca</p>':`<button onclick="addCart(${g.id})">Comprar – ${fmt(g.p)}</button>`}
 ${g.eds.map(e=>`<p class="mut">Edição ${e.n}: ${fmt(e.p)}</p>`).join('')}
 <h3>Avaliações</h3>${revs.map(r=>`<div class="card" style="margin-bottom:8px"><b>${r.by}</b> – nota ${r.n}/10<br>${r.c||''}<br><span class="mut">Tempo de jogo: ${r.hNow}h (na avaliação: ${r.hAt}h)</span></div>`).join('')||'<p class="mut">Sem avaliações.</p>'}
 </div><div><h2>${g.t}</h2><p>${g.syn}</p><p>Nota média: <b>${avg(g.id)}</b></p><p><span class="tag">${g.g}</span><span class="tag">${g.age?g.age+'+':'Livre'}</span></p><p class="mut">Idiomas: ${g.lang}</p></div></div>`}
function ageGate(g,u){return `<div class="card form"><h2>Classificação ${g.age}+</h2><p>Sua idade é incompatível. Confirme sua idade por e-mail (simulado) para acessar.</p><button onclick="confirmAge(${g.id})">Enviar e confirmar por e-mail</button></div>`}
function confirmAge(id){const u=user(),g=CATALOG.find(x=>x.id===id);
 // RN01: só libera se a data de nascimento informada comprova idade mínima
 if(age(u.bd)<g.age){toast('Idade insuficiente: acesso negado a este jogo.');return go('store')}
 u.verified.push(id);upd(u);render()}

// ---- Carrinho / pagamento (RF02) ----
function addCart(id){const u=user();if(!u){toast('Faça login para comprar.');return go('login')}
 if(!u.cart.includes(id))u.cart.push(id);upd(u);toast('Adicionado ao carrinho.');render()}
function viewCart(){const u=user();const items=u.cart.map(i=>CATALOG.find(g=>g.id===i));
 if(!items.length)return '<h2>Carrinho</h2><p class="mut">Vazio.</p>';
 return `<h2>Carrinho</h2><table>${items.map(g=>`<tr><td>${g.t}</td><td>${fmt(g.p)}</td><td><button class="bad" onclick="rmCart(${g.id})">Remover</button></td></tr>`).join('')}</table>
 <h3>Total: ${fmt(items.reduce((s,g)=>s+g.p,0))}</h3><button onclick="checkout()">Finalizar pedido</button>`}
function rmCart(id){const u=user();u.cart=u.cart.filter(x=>x!==id);upd(u);render()}
function checkout(){const u=user();u.pending={items:[...u.cart],total:u.cart.reduce((s,i)=>s+CATALOG.find(g=>g.id===i).price??0,0),start:Date.now()};
 u.pending.total=u.cart.reduce((s,i)=>s+CATALOG.find(g=>g.id===i).p,0);upd(u);go('pay')}
function viewPay(){const u=user();const p=u.pending;if(!p)return go('cart');
 S.timer=setInterval(()=>{const left=300-Math.floor((Date.now()-p.start)/1000);const el=$('#tm');
  if(left<=0){clearInterval(S.timer);const x=user();x.pending=null;x.orders.push({date:new Date().toLocaleString('pt-BR'),items:p.items,total:p.total,status:'Cancelado (tempo esgotado)'});upd(x);toast('Pedido cancelado: 5 minutos esgotados.');return go('cart')}
  if(el)el.textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0')},500);
 return `<div class="card form"><h2>Pagamento</h2><p>Total: <b>${fmt(p.total)}</b> – tempo restante: <b id="tm">5:00</b></p>
 <select id="pm" onchange="payFields()"><option>Cartão</option><option>Pix</option><option>Boleto</option></select><div id="pf"><input id="cn" placeholder="Número do cartão" value="${u.card||''}"></div>
 <button onclick="pay()">Pagar</button> <button class="sec" onclick="cancelPay()">Cancelar</button></div>`}
function payFields(){const m=$('#pm').value;$('#pf').innerHTML=m==='Cartão'?'<input id="cn" placeholder="Número do cartão">':m==='Pix'?'<p class="mut">Chave Pix simulada: pv-pagamentos@playvault.com</p>':'<p class="mut">Boleto simulado: 34191.79001 01043.510047 91020.150008 1 00000000000000</p>'}
function cancelPay(){const u=user();u.pending=null;upd(u);go('cart')}
function pay(){const u=user(),p=u.pending,m=$('#pm').value;
 if(m==='Cartão'&&!/^\d{12,19}$/.test(($('#cn').value||'').replace(/\s/g,'')))return toast('Pagamento recusado: cartão inválido.');
 const today=Date.now();p.items.forEach(id=>{if(!owned(u,id))u.library.push({id,hours:0,fav:false,installed:false,since:today})});
 u.orders.push({date:new Date().toLocaleString('pt-BR'),items:p.items,total:p.total,status:'Pago via '+m});u.cart=[];u.pending=null;upd(u);toast('Compra concluída!');go('library')}
function viewHistory(){const u=user();return `<h2>Histórico de compras</h2>${u.orders.length?`<table><tr><th>Data</th><th>Jogos</th><th>Total</th><th>Status</th></tr>${u.orders.map(o=>`<tr><td>${o.date}</td><td>${o.items.map(i=>CATALOG.find(g=>g.id===i).t).join(', ')}</td><td>${fmt(o.total)}</td><td>${o.status}</td></tr>`).join('')}</table>`:'<p class="mut">Nenhuma compra.</p>'}`}

// ---- Biblioteca ----
function viewLibrary(){const u=user();let tab=S.tab||'all';
 const list=u.library.map(l=>({...l,g:CATALOG.find(g=>g.id===l.id)})).filter(l=>tab==='all'||l.fav).sort((a,b)=>a.g.t.localeCompare(b.g.t,'pt'));
 return `<h2>Biblioteca</h2><p><button class="${tab==='all'?'':'sec'}" onclick="S.tab='all';render()">Todos</button> <button class="${tab==='fav'?'':'sec'}" onclick="S.tab='fav';render()">Favoritos</button></p>
 ${list.map(l=>{const days=(Date.now()-l.since)/864e5,ref=l.hours<4&&days<60;return `<div class="card" style="margin-bottom:10px"><b>${l.g.e} ${l.g.t}</b> <span class="mut">${l.hours.toFixed(1)}h jogadas</span><br><br>
 ${l.installed?`<button onclick="play(${l.id})">▶ Iniciar</button> <button class="sec" onclick="uninstall(${l.id})">Desinstalar</button>`:`<button onclick="install(${l.id})">⬇ Baixar</button>`}
 <button class="sec" onclick="fav(${l.id})">${l.fav?'★':'☆'} Favorito</button> <button class="sec" onclick="go('review',${l.id})">Avaliar</button>
 ${ref?`<button class="bad" onclick="refund(${l.id})">Reembolsar</button>`:''}</div>`}).join('')||'<p class="mut">Nenhum jogo.</p>'}`}
function lib(id,f){const u=user(),l=owned(u,id);f(l,u);upd(u);render()}
const install=id=>lib(id,l=>{l.installed=true;toast('Download simulado concluído.')});
const uninstall=id=>lib(id,l=>l.installed=false);
const fav=id=>lib(id,l=>l.fav=!l.fav);
const play=id=>lib(id,l=>{l.hours+=1.5;toast('Jogando… +1,5h de tempo de jogo (simulado).')});
function refund(id){lib(id,(l,u)=>{const g=CATALOG.find(x=>x.id===id);u.library=u.library.filter(x=>x.id!==id);u.reviews=u.reviews.filter(r=>r.id!==id);u.orders.push({date:new Date().toLocaleString('pt-BR'),items:[id],total:-g.p,status:'Reembolsado'});toast('Reembolso de '+fmt(g.p)+' efetuado.')})}
// ---- Avaliação (RN02) ----
function viewReview(){const u=user(),g=CATALOG.find(x=>x.id===S.gid);if(!owned(u,g.id))return '<p>Só é possível avaliar jogos que você possui.</p>';
 return `<div class="card form"><h2>Avaliar ${g.t}</h2><label>Nota (0 a 10)</label><input id="nt" type="number" min="0" max="10" step="1"><textarea id="cm" placeholder="Comentário (opcional)"></textarea><button onclick="review(${g.id})">Enviar</button></div>`}
function review(id){const n=Number($('#nt').value);if($('#nt').value===''||n<0||n>10||!Number.isInteger(n))return toast('Nota deve ser entre 0 e 10.');
 const u=user(),l=owned(u,id);u.reviews=u.reviews.filter(r=>r.id!==id);u.reviews.push({id,n,c:$('#cm').value.trim(),hAt:l.hours.toFixed(1),hNow:l.hours.toFixed(1)});upd(u);toast('Avaliação publicada.');go('game',id)}
// ---- Perfil ----
function viewProfile(){const u=user();return `<div class="card form"><h2>Meu perfil</h2><label>Nome real</label><input id="rn" value="${u.name}"><label>Nome online</label><input id="on" value="${u.online}">
 <label>Status</label><select id="st">${['Online','Não perturbar','Invisível'].map(s=>`<option ${u.status===s?'selected':''}>${s}</option>`).join('')}</select>
 <label>Cartão salvo (opcional)</label><input id="cc" value="${u.card||''}"><button onclick="saveProfile()">Salvar</button> <button class="bad" onclick="delAcc()">Excluir conta (LGPD)</button></div>`}
function saveProfile(){const u=user();Object.assign(u,{name:$('#rn').value,online:$('#on').value,status:$('#st').value,card:$('#cc').value});upd(u);toast('Perfil atualizado.');render()}
function delAcc(){if(!confirm('Excluir conta e todos os dados?'))return;save('users',load('users',[]).filter(x=>x.email!==user().email));logout()}

function render(){header();const u=user();
 const guarded=['library','cart','history','profile','pay','review'];
 if(guarded.includes(S.view)&&!u){S.view='login'}
 const V={store:viewStore,game:viewGame,login:viewLogin,register:viewRegister,cart:()=>viewCart(),pay:viewPay,library:viewLibrary,history:viewHistory,profile:viewProfile,review:viewReview};
 const h=V[S.view]();if(h!==undefined)$('#app').innerHTML=h}
render();
