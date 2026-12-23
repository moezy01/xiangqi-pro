import './style.css';
import { createEngine } from 'pikafish-js';
import { Game, START_FEN, legalMovesFrom } from '@pikafish-js/rules';
import workerUrl from 'pikafish-js/engine.worker.js?url';

const $ = id => document.getElementById(id);
const glyph = { k:'帅', a:'仕', b:'相', n:'马', r:'车', c:'炮', p:'兵', K:'将', A:'士', B:'象', N:'马', R:'车', C:'炮', P:'卒' };
let game = new Game(START_FEN);
let engine = null, thinking = false, selected = null, targets = [], moves = [];
let toastTimer;
const fen = () => game.fen;
function toast(msg) {
  const el=$('toast'); el.textContent=msg; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove('show'),2800);
}
function showStatus(msg){$('message').textContent=msg;}
function draw() {
  const board=$('board'); board.innerHTML='';
  for(let rank=9;rank>=0;rank--) for(let file=0;file<9;file++){
    const square=document.createElement('button');
    square.type='button'; square.className='cell';
    square.style.left=`${file*12.5}%`; square.style.top=`${(9-rank)*11.1111}%`;
    const piece=game.position.board[rank]?.[file] ?? null;
    if(piece){
      const stone=document.createElement('span');
      stone.className='piece'+(piece.color==='w'?'':' black');
      if(selected?.file===file&&selected?.rank===rank)stone.classList.add('selected');
      stone.textContent=glyph[piece.type]||piece.type;square.append(stone);
    }
    if(targets.some(m=>m.to.file===file&&m.to.rank===rank))square.classList.add('target');
    square.addEventListener('click',()=>onSquare(file,rank));
    board.append(square);
  }
  $('roundNo').textContent=String(Math.floor(moves.length/2)+1);
  $('moveCount').textContent=`${moves.length} 着`;
  $('turnText').textContent=moves.length%2?'黑方思考中':'红方先行';
  $('turnDot').className='turn-dot'+(moves.length%2?' black':'');
  $('undoBtn').disabled=!moves.length||thinking;
  $('hintBtn').disabled=!engine||thinking||moves.length%2===1;
  $('moves').innerHTML=moves.length?moves.map((m,i)=>`<span class="move-chip"><em>${Math.floor(i/2)+1}${i%2?'…':'.'}</em>${m}</span>`).join(''):'<span class="empty">落子后将在这里记录棋谱</span>';
}
function onSquare(file,rank){
  if(thinking||moves.length%2===1)return;
  if(selected){
    const candidate=targets.find(m=>m.to.file===file&&m.to.rank===rank);
    if(candidate){playHuman(candidate);return;}
  }
  const at=game.position.board[rank]?.[file] ?? null;
  if(at && at.color==='w'){selected={file,rank};targets=legalMovesFrom(game.position,selected);draw();return;}
  selected=null;targets=[];draw();
}
async function playHuman(m){
  try{
    const ucci=String.fromCharCode(97+m.from.file)+m.from.rank+String.fromCharCode(97+m.to.file)+m.to.rank;
    game.moveUcci(ucci);moves.push(ucci);selected=null;targets=[];draw();
    if(game.status()?.over){showStatus('对局结束');return;}
    await playComputer();
  }catch(e){toast('走子失败：'+e.message);}
}
async function playComputer(){
  if(!engine){toast('请先启动 Pikafish 引擎');return;}
  thinking=true;draw();$('thinking').textContent='正在搜索';showStatus('Pikafish 正在计算…');
  try{
    const result=await engine.play({fen:fen(),movetime:Number($('timeSelect').value)});
    const best=result?.bestmove;
    if(!best||best==='(none)'||best==='0000')throw new Error('引擎未返回着法');
    game.moveUcci(best);moves.push(best);
    $('thinking').textContent='搜索完成';showStatus('Pikafish 已落子');
  }catch(e){toast('引擎对弈失败：'+e.message);showStatus('引擎错误');}
  finally{thinking=false;selected=null;targets=[];draw();}
}
async function boot(){
  if(engine)return;
  $('startBtn').disabled=true;$('thinking').textContent='加载中…';showStatus('正在下载并校验 NNUE 网络');
  try{
    engine=await createEngine({
      build:'auto',
      variants:{
        strong:{
          builds:{
            'threads-simd':{js:'/engine/strong/threads-simd/pikafish.js',wasm:'/engine/strong/threads-simd/pikafish.wasm'},
            'single-simd':{js:'/engine/strong/single-simd/pikafish.js',wasm:'/engine/strong/single-simd/pikafish.wasm'},
            'single-nosimd':{js:'/engine/strong/single-nosimd/pikafish.js',wasm:'/engine/strong/single-nosimd/pikafish.wasm'}
          },
          netUrl:'/engine/pikafish.nnue',
          netSha256:'810ef8ecb0d0697755deac0a1d956296d762132f63b74fc4f8658f2ec5203f5b'
        }
      },
      variant:'strong',
      workerUrl:workerUrl,
      hashMB:32,
      onNetProgress:({loaded,total})=>{
        $('progressBar').style.width=`${Math.floor(loaded/total*100)}%`;
        $('thinking').textContent=`网络加载 ${Math.floor(loaded/total*100)}%`;
      }
    });
    engine.on('info',info=>{
      $('depth').textContent='深度 '+(info.depth??'—');
      $('nps').textContent='速度 '+(info.nps?Math.round(info.nps/1000)+'k N/s':'—');
      $('eval').textContent='评估 '+(info.score?.value??'—');
    });
    $('engineState').textContent='Pikafish 已就绪';$('engineState').classList.add('ready');
    $('thinking').textContent='最强网络就绪';$('startBtn').textContent='引擎已启动';
    $('startBtn').disabled=false;showStatus('引擎就绪，你执红先行');toast('Pikafish 已就绪');
  }catch(e){engine=null;$('startBtn').disabled=false;$('thinking').textContent='启动失败';toast('引擎加载失败：'+e.message);}
}
$('startBtn').addEventListener('click',boot);
$('undoBtn').addEventListener('click',()=>{
  if(thinking||!moves.length)return;
  const undoCount=Math.min(2,moves.length);
  for(let i=0;i<undoCount;i++){game.undo();moves.pop();}
  selected=null;targets=[];draw();showStatus('已悔去最近一回合');
});
$('hintBtn').addEventListener('click',async()=>{
  if(!engine)return;
  $('thinking').textContent='分析中…';
  try{const r=await engine.play({fen:fen(),movetime:2000});toast('推荐着法：'+r.bestmove);}
  catch(e){toast('分析失败：'+e.message);}
  $('thinking').textContent='待命';
});
$('newBtn').addEventListener('click',()=>{
  if(thinking)return;
  game=new Game(START_FEN);moves=[];selected=null;targets=[];draw();showStatus('新对局开始，红方先行');
});
draw();
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));