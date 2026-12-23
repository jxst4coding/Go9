// 落子手臂：中指壓在棋子上、食指托在下方；黑棋由下方、白棋由上方伸入
const PLACE=520;let handTimer=null;
(()=>{const part=(d,f='url(#skin)')=>`<path d="${d}" fill="${f}" stroke="#a66d4e" stroke-width="2"/>`;
const ball=(id,a,b)=>`<radialGradient id="${id}" cx=".35" cy=".3" r=".75"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`;
document.getElementById('hand').innerHTML=`<svg viewBox="0 0 200 1000" overflow="visible"><defs><linearGradient id="skin"><stop stop-color="#c98c67"/><stop offset=".45" stop-color="#f3c6a2"/><stop offset="1" stop-color="#cf946f"/></linearGradient>${ball('hb','#666','#050505')}${ball('hw','#fff','#b9b6ae')}
<linearGradient id="sl" x1="0" y1="0" x2="0" y2="1"><stop offset=".6" style="stop-color:var(--sleeve)"/><stop offset="1" style="stop-color:var(--sleeve);stop-opacity:0"/></linearGradient></defs>
${part('M72 295C72 340 62 380 60 420L148 420C145 380 136 340 138 295')}
<path d="M54 400Q104 384 154 400L170 650L34 650Z" fill="url(#sl)"/><path d="M54 400Q104 384 154 400L156 424Q104 408 52 424Z" fill="#e9e1d2"/>
${part('M148 230C150 180 154 152 169 158C185 166 178 205 164 250')}
${part('M122 215C120 155 126 128 143 130C161 134 158 180 156 220')}
${part('M80 300C38 270 26 215 48 172C60 150 84 162 77 186C68 212 75 235 98 250')}
${part('M58 200C62 150 66 100 72 52C76 28 101 31 99 55C97 95 92 140 96 195')}
${part('M56 190C78 166 150 168 166 205C172 245 142 272 138 310Q105 322 72 310C68 275 42 235 56 190Z')}
<circle class="pinched" cx="100" cy="50" r="24"/>
${part('M93 195C96 150 96 108 99 76C102 50 127 52 128 78C129 112 128 150 133 192')}
<path d="M106 66C108 56 120 56 121 67L120 84Q113 89 106 83Z" fill="#f6c9bd" stroke="#c4846c"/><path d="M109 66Q113 61 117 66" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/>
<path d="M101 122q12-6 24 0M103 129q10-4 20 0M69 120q12-5 25 1M98 196q16-14 30 0M132 204q10-12 22-2M64 210q10-10 24-6M108 215q6 35 2 70M128 215q10 30 4 62" fill="none" stroke="#b47756" stroke-width="2" stroke-linecap="round" opacity=".5"/></svg>`})();
function stopHand(){clearTimeout(handTimer);document.getElementById('hand').getAnimations().forEach(a=>a.cancel())}
function showHand(x,y){stopHand();const h=document.getElementById('hand'),s=h.querySelector('.pinched'),{pad,step}=dims(),white=board[y][x]===2;
 h.style.left=(pad+x*step)/7.2+'%';h.style.top=(pad+y*step)/7.2+'%';h.classList.toggle('far',white);s.setAttribute('fill',white?'url(#hw)':'url(#hb)');s.style.opacity=1;
 const at=(d,k)=>`translate(-50%,-5%) rotate(${white?180:0}deg) translateY(${d}%) scale(${k})`;
 h.animate([{opacity:0,transform:at(24,1.18)},{opacity:1,offset:.18},{transform:at(1.2,1.06),offset:.44},{transform:at(0,.98),offset:.55},{transform:at(0,1),offset:.66},{opacity:1,offset:.76},{opacity:0,transform:at(22,1.1)}],{duration:950,easing:'ease-in-out'});
 handTimer=setTimeout(()=>{s.style.opacity=0;playSound('stone');draw()},PLACE)}
