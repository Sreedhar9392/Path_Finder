const ROWS = 20, COLS = 20;
let grid = [], startCell = null, endCell = null;
let mode = 'start', running = false;

const gridContainer = document.getElementById('grid-container');
const btnStart = document.getElementById('set-start');
const btnEnd = document.getElementById('set-end');
const btnWalls = document.getElementById('draw-walls');
const btnBFS = document.getElementById('bfs-btn');
const btnDFS = document.getElementById('dfs-btn');
const btnReset = document.getElementById('reset-btn');
const modeButtons = [btnStart, btnEnd, btnWalls];
const algoButtons = [btnBFS, btnDFS];

function createGrid() {
  gridContainer.innerHTML = '';
  grid = [];
  mode = 'start'; startCell = null; endCell = null; running = false;
  modeButtons.forEach(b => b.classList.remove('active'));
  btnStart.classList.add('active');
  enableModeButtons(true); enableAlgoButtons(true);

  for (let r=0; r<ROWS; r++) {
    let row=[];
    for (let c=0; c<COLS; c++) {
      let cell = document.createElement('div');
      cell.classList.add('cell');
      cell.dataset.row=r; cell.dataset.col=c;
      cell.addEventListener('mousedown',()=>handleClick(cell));
      cell.addEventListener('mouseover',e=>{
        if(e.buttons===1 && mode==='wall' &&
          !cell.classList.contains('start') &&
          !cell.classList.contains('end')){
          cell.classList.add('wall');
        }
      });
      gridContainer.appendChild(cell);
      row.push(cell);
    }
    grid.push(row);
  }
}

function handleClick(cell){
  if(running) return;
  if(mode==='start'){
    if(startCell) startCell.classList.remove('start');
    startCell=cell; cell.classList.remove('end','wall'); cell.classList.add('start');
  }
  else if(mode==='end'){
    if(endCell) endCell.classList.remove('end');
    endCell=cell; cell.classList.remove('start','wall'); cell.classList.add('end');
  }
  else if(mode==='wall'){
    if(!cell.classList.contains('start') && !cell.classList.contains('end')){
      cell.classList.toggle('wall');
    }
  }
}

function getNeighbors(cell){
  const r=+cell.dataset.row, c=+cell.dataset.col;
  const nbrs=[];
  if(r>0) nbrs.push(grid[r-1][c]);
  if(r<ROWS-1) nbrs.push(grid[r+1][c]);
  if(c>0) nbrs.push(grid[r][c-1]);
  if(c<COLS-1) nbrs.push(grid[r][c+1]);
  return nbrs.filter(n=>!n.classList.contains('wall'));
}

async function bfs(){
  if(!startCell||!endCell) return alert("Select Start and End first");
  await runAlgo(async ()=>{
    let q=[[startCell,null]]; let came=new Map(); let found=false;
    while(q.length){
      const [cur,prev]=q.shift();
      if(!came.has(cur)){
        came.set(cur,prev);
        if(cur===endCell){found=true; break;}
        if(cur!==startCell && cur!==endCell){ cur.classList.add('visited'); await sleep(20);}
        for(const n of getNeighbors(cur)) if(!came.has(n)) q.push([n,cur]);
      }
    }
    if(found) await drawPath(came); else await indicateNoPath();
  },btnBFS);
}

async function dfs(){
  if(!startCell||!endCell) return alert("Select Start and End first");
  await runAlgo(async ()=>{
    let st=[[startCell,null]]; let came=new Map(); let found=false;
    while(st.length){
      const [cur,prev]=st.pop();
      if(!came.has(cur)){
        came.set(cur,prev);
        if(cur===endCell){found=true; break;}
        if(cur!==startCell && cur!==endCell){cur.classList.add('visited'); await sleep(20);}
        for(const n of getNeighbors(cur)) if(!came.has(n)) st.push([n,cur]);
      }
    }
    if(found) await drawPath(came); else await indicateNoPath();
  },btnDFS);
}

async function drawPath(came){
  let cur=endCell; let path=[];
  while(cur){ path.push(cur); cur=came.get(cur); }
  path.reverse();
  grid.flat().forEach(c=>c.classList.remove('arrow-up','arrow-down','arrow-left','arrow-right'));
  for(let i=0;i<path.length-1;i++){
    const cell=path[i];
    if(cell!==startCell && cell!==endCell) cell.classList.add('path');
    const next=path[i+1];
    const r1=+cell.dataset.row,c1=+cell.dataset.col;
    const r2=+next.dataset.row,c2=+next.dataset.col;
    if(r2===r1-1) cell.classList.add('arrow-up');
    else if(r2===r1+1) cell.classList.add('arrow-down');
    else if(c2===c1-1) cell.classList.add('arrow-left');
    else if(c2===c1+1) cell.classList.add('arrow-right');
    await sleep(40);
  }
}

function resetVisuals(){
  grid.flat().forEach(cell=>{
    cell.classList.remove('visited','path','arrow-up','arrow-down','arrow-left','arrow-right');
  });
}

function sleep(ms){ return new Promise(res=>setTimeout(res,ms)); }

function activateMode(btn){
  modeButtons.forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
}

btnStart.onclick=()=>{ if(!running){ mode='start'; activateMode(btnStart);} };
btnEnd.onclick=()=>{ if(!running){ mode='end'; activateMode(btnEnd);} };
btnWalls.onclick=()=>{ if(!running){ mode='wall'; activateMode(btnWalls);} };
btnReset.onclick=()=>{ if(!running) createGrid(); };

function enableModeButtons(flag){ modeButtons.forEach(b=>b.disabled=!flag); }
function enableAlgoButtons(flag){ algoButtons.forEach(b=>b.disabled=!flag); }

async function runAlgo(fn,btn){
  running=true; enableModeButtons(false); enableAlgoButtons(false);
  btn.classList.add('active'); resetVisuals();
  await fn();
  btn.classList.remove('active');
  enableModeButtons(true); enableAlgoButtons(true);
  if(mode==='start') btnStart.classList.add('active');
  else if(mode==='end') btnEnd.classList.add('active');
  else if(mode==='wall') btnWalls.classList.add('active');
  running=false;
}

// Assuming you have an element <div id="message-box" class="message-box"></div> in your HTML

function showMessage(text) {
  const msgBox = document.getElementById('message-box');
  msgBox.textContent = text;
  msgBox.style.display = 'block';
  setTimeout(() => {
    msgBox.style.display = 'none';
  }, 4000);
}

async function indicateNoPath() {
  if (!endCell) return;
  endCell.classList.add('unreachable-end');
  showMessage('No path found: The end point is unreachable.');
  await sleep(4000); // Keep highlight for 4 seconds
  endCell.classList.remove('unreachable-end');
}
btnBFS.onclick=bfs; btnDFS.onclick=dfs;

createGrid();
