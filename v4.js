// V4：主選單、存檔、氣數、特效、結算
const store={get(k){try{return JSON.parse(localStorage.getItem(k))||[]}catch(e){return[]}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){alert('無法儲存：瀏覽器空間不足或停用儲存');return false}}};
const keep=()=>{try{localStorage.setItem('go9.cfg',JSON.stringify(cfg))}catch(e){}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
const clockText=s=>String(s/60|0).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
const modeName=(m,d)=>m==='ai'?'人機・'+{easy:'簡單',normal:'普通',hard:'困難'}[d]:'本地雙人';
let secs=0,selected=null,aiTimer=null,pop=null,hold=null,bits=[],animating=false;
document.body.insertAdjacentHTML('beforeend',`<div id="menu"><div class="drops">${'<b></b>'.repeat(10)}</div><div class="menu-box"><h1>九路圍棋</h1><p>黑白之間，九路見天地</p>
<div class="pick"><select id="mMode" aria-label="遊戲模式"><option value="local">本地雙人</option><option value="ai">人機對戰</option></select><select id="mDiff" aria-label="電腦難度"><option value="easy">簡單</option><option value="normal" selected>普通</option><option value="hard">困難</option></select></div>
<button class="primary" data-a="start">開始遊戲</button><button data-a="resume">回到棋盤</button><div class="button-grid"><button data-a="rules">遊戲規則</button><button data-a="help">操作教學</button><button data-a="settings">遊戲設定</button><button data-a="records">棋局紀錄</button></div></div></div>
<div id="dlg" class="modal hidden"><div class="modal-box"><h2></h2><div></div><button data-a="close">關閉</button></div></div>`);
$('difficulty').options[0].text='簡單';$('difficulty').options[2].text='困難';
const menuOpen=()=>!$('menu').classList.contains('hidden'),paused=()=>menuOpen()||!$('dlg').classList.contains('hidden');
function dialog(title,html){$('dlg').querySelector('h2').textContent=title;$('dlg').querySelector('h2+div').innerHTML=html;$('dlg').classList.remove('hidden');syncAI()}
function closeDlg(){$('dlg').classList.add('hidden');$('dlg').classList.remove('win','lose');syncAI()}
const aiTurn=()=>mode()==='ai'&&turn===2&&!gameOver&&!replaying;
function syncAI(){const need=aiTurn()&&!paused();$('think').classList.toggle('hidden',!need);if(!need){clearTimeout(aiTimer);aiTimer=null}else if(!aiTimer)aiTimer=setTimeout(()=>{aiTimer=null;aiMove();syncAI()},1000)}
// 繪圖：彈跳、氣、提子粒子
const base={draw,stone,update,makeMove,newGame,undo,redo,pass,restore};
stone=(x,y,c)=>{if(hold&&hold.x===x&&hold.y===y&&performance.now()<hold.t)return;const t=pop&&pop.x===x&&pop.y===y?(performance.now()-pop.t)/400:1;if(t>=1)return base.stone(x,y,c);const {pad,step}=dims(),k=1+Math.sin(t*9)*(1-t)*.25;ctx.save();ctx.translate(pad+x*step,pad+y*step);ctx.scale(k,k);ctx.translate(-pad-x*step,-pad-y*step);base.stone(x,y,c);ctx.restore()};
function ring(x,y,r,color,fill){const {pad,step}=dims();ctx.beginPath();ctx.arc(pad+x*step,pad+y*step,r,0,7);ctx.lineWidth=4;ctx.strokeStyle=color;ctx.stroke();if(fill){ctx.fillStyle=fill;ctx.fill()}}
draw=()=>{const wait=hold&&performance.now()<hold.t,l=last;if(wait)last=null;base.draw();last=l;if(wait)hold.gone.forEach(g=>base.stone(...g));
 if(!wait&&last&&board[last.y][last.x])ring(last.x,last.y,11,'#e5483f');
 if(cfg.libs&&selected){if(!board[selected[1]][selected[0]])selected=null;else{const g=groupAt(board,...selected),bad=g.lib.size===1;g.stones.forEach(([x,y])=>ring(x,y,34,bad?'#e5483f':'#2fc4a0'));g.lib.forEach(k=>{const [x,y]=k.split(',').map(Number);ring(x,y,13,bad?'#e5483f':'#137a66',bad?'#ff8a7acc':'#6ff0cfcc')})}}
 const now=performance.now(),{pad,step}=dims();bits=bits.filter(p=>now-p.t<700);bits.forEach(p=>{const k=(now-p.t)/700;if(k<0)return;ctx.globalAlpha=1-k;ctx.fillStyle=p.c===1?'#111':'#fff';ctx.beginPath();ctx.arc(pad+p.x*step+p.dx*k,pad+p.y*step+p.dy*k,p.r*(1-k*.6),0,7);ctx.fill()});ctx.globalAlpha=1};
function animate(){if(animating)return;animating=true;const f=()=>{draw();if(bits.length||(pop&&performance.now()-pop.t<400))requestAnimationFrame(f);else animating=false};requestAnimationFrame(f)}
makeMove=(x,y,c,a)=>{const before=clone(board);if(!base.makeMove(x,y,c,a))return false;const t=performance.now()+(a?PLACE:0),gone=[];pop={x,y,t};
 before.forEach((r,j)=>r.forEach((v,i)=>{if(v&&!board[j][i]){gone.push([i,j,v]);bits.push({x:i,y:j,c:v,dx:0,dy:0,r:30,t});for(let n=0;n<10;n++)bits.push({x:i,y:j,c:v,dx:Math.cos(n*.63)*70,dy:Math.sin(n*.63)*70,r:7,t})}}));hold={x,y,t,gone};animate();return true};
update=()=>{base.update();$('clock').textContent=clockText(secs);$('modeLabel').textContent=modeName(mode(),$('difficulty').value);syncAI()};
restore=s=>{stopHand();hold=pop=null;bits=[];base.restore(s)};
newGame=()=>{stopHand();secs=0;selected=pop=hold=null;bits=[];clearTimeout(aiTimer);aiTimer=null;base.newGame()};
undo=()=>{if(replaying)return;do base.undo();while(mode()==='ai'&&turn===2&&history.length)};
redo=()=>{if(replaying)return;do base.redo();while(mode()==='ai'&&turn===2&&redoStack.length)};
pass=()=>{if(!replaying)base.pass()};
boardEl.removeEventListener('click',clickBoard);
boardEl.addEventListener('click',e=>{const r=boardEl.getBoundingClientRect(),{pad,step}=dims(),x=Math.round(((e.clientX-r.left)*720/r.width-pad)/step),y=Math.round(((e.clientY-r.top)*720/r.height-pad)/step);
 if(board[y]?.[x]){selected=[x,y];draw();if(cfg.libs){const n=groupAt(board,x,y).lib.size;$('status').textContent=`此棋串有 ${n} 氣`+(n===1?'：即將被提！':'')}return}
 selected=null;if(!aiTurn())clickBoard(e)});
finish=()=>{gameOver=true;const s=score(),diff=s.black-s.white,winner=diff>0?'黑棋勝':diff<0?'白棋勝':'平手',lost=mode()==='ai'&&diff<0;update();
 store.set('go9.results',[{date:new Date().toLocaleString('zh-TW'),mode:modeName(mode(),$('difficulty').value),winner,black:s.black,white:s.white},...store.get('go9.results')].slice(0,30));
 const row=(n,a,b)=>`<tr><th>${n}</th><td>${a}</td><td>${b}</td></tr>`;
 dialog(mode()==='ai'&&diff?(lost?'惜敗，白棋勝':'你贏了！黑棋勝'):winner,`<div class="medal ${lost?'':'glow'}">${diff<0?'○':'●'}</div><table>${row('','黑','白')}${row('總分',s.black,s.white)}${row('圍住空點',s.territory[1],s.territory[2])}${row('盤上棋子',s.stones[1],s.stones[2])}${row('提子',captures[1],captures[2])}</table><p>總落子 ${moves.filter(m=>!m.pass).length}・時間 ${clockText(secs)}</p><p class="hint">簡化中國數子法估算，白貼 6.5 目；未判定死子，非正式裁判結果。提子數僅供參考，不另加分。</p><button class="primary" data-a="again">再玩一次</button> <button data-a="home">返回主選單</button>`);
 $('dlg').classList.add(lost?'lose':'win');playSound(lost?'capture':'win')};
function saveGame(){if(replaying)return alert('請先結束回放');const d=new Date().toLocaleString('zh-TW'),name=prompt('存檔名稱','棋局 '+d);if(name===null)return;
 if(store.set('go9.saves',[{id:Date.now(),name:name||'未命名',date:d,mode:mode(),difficulty:$('difficulty').value,secs,cfg:{...cfg},state:snapshot(),history,redoStack},...store.get('go9.saves')]))$('status').textContent='已儲存棋局'}
function loadGame(id){const s=store.get('go9.saves').find(v=>v.id===id);if(!s)return;newGame();$('mode').value=s.mode;$('difficulty').value=s.difficulty;Object.assign(cfg,s.cfg);keep();applyCfg();history=s.history;redoStack=s.redoStack;secs=s.secs;$('menu').classList.add('hidden');closeDlg();restore(s.state);$('status').textContent='已載入：'+s.name}
function records(){const saves=store.get('go9.saves'),res=store.get('go9.results');dialog('棋局紀錄','<h3>存檔</h3>'+(saves.map(s=>`<div class="row"><span>${esc(s.name)}<small>${esc(s.date)}・${modeName(s.mode,s.difficulty)}</small></span><button data-a="load" data-id="${s.id}">載入</button><button data-a="del" data-id="${s.id}">刪除</button></div>`).join('')||'<p>尚無存檔，對局中按「儲存棋局」。</p>')+'<h3>對局結果</h3>'+(res.map(r=>`<div class="row"><span>${r.winner}　${r.black}：${r.white}<small>${esc(r.date)}・${r.mode}</small></span></div>`).join('')||'<p>完成一局後會記在這裡。</p>'))}
function applyCfg(){document.body.dataset.theme=themes[theme=cfg.theme];$('libBtn').textContent='氣數：'+(cfg.libs?'開':'關');applyAudio();draw()}
function settings(){const chk=(k,n)=>`<label class="row">${n}<input type="checkbox" data-k="${k}" ${cfg[k]?'checked':''}></label>`,rng=(k,n)=>`<label class="row">${n}<input type="range" max="100" data-k="${k}" value="${cfg[k]}"></label>`,sel=(k,n,o)=>`<label class="row">${n}<select data-k="${k}">${o.map(([v,t])=>`<option value="${v}" ${cfg[k]==v?'selected':''}>${t}</option>`).join('')}</select></label>`;
 dialog('遊戲設定',chk('music','背景音樂')+rng('mv','音樂音量')+chk('sfx','音效')+rng('sv','音效音量')+sel('tune','背景音樂',[['calm','清泉'],['night','夜弈']])+sel('stone','落子聲',[['wood','木盤'],['crisp','清脆']])+sel('theme','棋盤主題',[[0,'榧木'],[1,'墨石'],[2,'青玉']])+chk('libs','顯示氣數'))}
$('dlg').addEventListener('input',e=>{const t=e.target,k=t.dataset.k;if(!k)return;cfg[k]=t.type==='checkbox'?t.checked:['mv','sv','theme'].includes(k)?+t.value:t.value;keep();startMusic();applyCfg()});
const texts={rules:['遊戲規則','黑先，雙方輪流在交叉點落子。相連同色棋子共用「氣」（上下左右的空點），氣盡即提除。禁止自殺；打劫不可立即回提（未實作超級劫）。雙方連續停一手即終局，以簡化中國數子法估算：棋子＋圍住的空點，白貼 6.5 目。請先提淨死子再停手。'],help:['操作教學','點空交叉點落子；點棋子看氣（紅色代表只剩一氣）。「提示好手」標出建議點。人機模式你執黑，悔棋會一次退回雙方各一手。「棋譜回放」可逐手檢視，再按一次返回。按「儲存棋局」可保存多個進度。']};
const acts={start(){$('mode').value=$('mMode').value;$('difficulty').value=$('mDiff').value;newGame();acts.resume()},resume(){$('menu').classList.add('hidden');syncAI()},home(){closeDlg();$('menu').classList.remove('hidden');syncAI()},again(){closeDlg();newGame()},close:closeDlg,settings,records,load:loadGame,del(id){if(confirm('刪除此存檔？')){store.set('go9.saves',store.get('go9.saves').filter(s=>s.id!==id));records()}}};
for(const k in texts)acts[k]=()=>dialog(texts[k][0],`<p class="text">${texts[k][1]}</p>`);
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)acts[b.dataset.a](+b.dataset.id)});
$('newBtn').onclick=()=>newGame();$('undoBtn').onclick=()=>undo();$('redoBtn').onclick=()=>redo();$('passBtn').onclick=()=>{if(!aiTurn())pass()};
$('saveBtn').onclick=saveGame;$('loadBtn').onclick=records;$('menuBtn').onclick=acts.home;$('soundBtn').onclick=settings;
$('libBtn').onclick=()=>{cfg.libs=!cfg.libs;keep();applyCfg()};$('themeBtn').onclick=()=>{cfg.theme=(theme+1)%3;keep();applyCfg()};
setInterval(()=>{if(!paused()&&!gameOver&&!replaying&&!document.hidden)$('clock').textContent=clockText(++secs)},1000);
const syncPick=()=>$('mDiff').hidden=$('mMode').value!=='ai';
$('mMode').onchange=syncPick;syncPick();
applyCfg();newGame();
