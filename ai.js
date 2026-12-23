// 電腦 AI：戰術＋勢力評估
function groupsNear(b,x,y,c){const seen=new Set(),out=[];for(const [a,d] of neighbors(x,y))if(b[d][a]===c&&!seen.has(a+','+d)){const g=groupAt(b,a,d);g.stones.forEach(s=>seen.add(s+''));out.push(g)}return out}
function influence(b,c){const s=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(b[y][x])s.push([x,y,b[y][x]]);let v=0;for(let y=0;y<N;y++)for(let x=0;x<N;x++){let d={1:9,2:9};for(const [a,e,k] of s)d[k]=Math.min(d[k],Math.abs(a-x)+Math.abs(e-y));v+=Math.sign(d[3-c]-d[c])}return v}
function evaluateMove(b,x,y,c,r,level){
 const own=groupAt(r.board,x,y),mine=groupsNear(b,x,y,c),foe=groupsNear(b,x,y,3-c),near=neighbors(x,y);
 let s=r.killed.length*22;
 if(own.lib.size===1)s-=14+own.stones.length*3;
 else mine.forEach(g=>{if(g.lib.size===1)s+=16+g.stones.length*3});
 if(!r.killed.length&&near.every(([a,d])=>b[d][a]===c)&&mine.every(g=>g.lib.size>1))s-=60; // 不填自己的眼
 if(level==='easy')return s;
 groupsNear(r.board,x,y,3-c).forEach(g=>{if(own.lib.size>1&&g.lib.size===1)s+=9+g.stones.length*2;else if(g.lib.size===2)s+=3});
 if(mine.length>1)s+=7; // 連接
 if(foe.length>1)s+=6; // 切斷
 s+=Math.min(own.lib.size,5);
 const edge=Math.min(x,y,N-1-x,N-1-y);if(!mine.length&&!foe.length)s+=[-9,0,5,3,2][edge];
 if(level==='hard')s+=(influence(r.board,c)-influence(b,c))*.6;
 return s}
function legalMoves(b,c,ko){const out=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++){const r=playOn(b,x,y,c);if(r&&JSON.stringify(r.board)!==ko)out.push({x,y,result:r})}return out}
function rankedMoves(c,level='hard'){
 const list=legalMoves(board,c,koForbidden);list.forEach(m=>m.score=evaluateMove(board,m.x,m.y,c,m.result,level)+Math.random());
 list.sort((a,b)=>b.score-a.score);
 if(level==='hard'){list.slice(0,14).forEach(m=>{const ko=JSON.stringify(board);const reply=Math.max(0,...legalMoves(m.result.board,3-c,ko).map(o=>evaluateMove(m.result.board,o.x,o.y,3-c,o.result,'normal')));m.score-=reply*.6});const top=list.splice(0,14).sort((a,b)=>b.score-a.score);list.unshift(...top)}
 return list}
function aiMove(){
 if(gameOver||replaying||mode()!=='ai'||turn!==2)return;
 const d=$('difficulty').value,list=rankedMoves(2,d),s=estimate();
 if(!list.length||list[0].score<-10||(passes&&s.white>s.black&&list[0].score<12))return pass();
 const n=d==='easy'?Math.ceil(list.length*.4):d==='normal'?2:1;
 const pool=list.slice(0,n).filter(m=>m.score>=(d==='easy'?-5:list[0].score-4));
 const m=pool[Math.floor(Math.random()*pool.length)]||list[0];makeMove(m.x,m.y,2,true)}
