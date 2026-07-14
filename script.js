const drawButton = document.querySelector('#drawButton');
const resetButton = document.querySelector('#resetButton');
const mainBalls = [...document.querySelectorAll('#mainBalls .ball')];
const bonusBall = document.querySelector('#bonusBall');
const historyList = document.querySelector('#historyList');
const drawCount = document.querySelector('#drawCount');
let history = [];
let drawing = false;

function secureRandom(max) {
  if (globalThis.crypto?.getRandomValues) {
    const ceiling = Math.floor(0x100000000 / max) * max;
    const buffer = new Uint32Array(1);
    do globalThis.crypto.getRandomValues(buffer); while (buffer[0] >= ceiling);
    return buffer[0] % max;
  }
  return Math.floor(Math.random() * max);
}

function createDraw() {
  const pool = Array.from({ length: 30 }, (_, index) => index + 1);
  for (let index = pool.length - 1; index > 0; index--) {
    const target = secureRandom(index + 1);
    [pool[index], pool[target]] = [pool[target], pool[index]];
  }
  return { main: pool.slice(0, 6).sort((a, b) => a - b), bonus: pool[6] };
}

function setBall(ball, number, bonus = false) {
  ball.textContent = String(number).padStart(2, '0');
  ball.className = `ball${bonus ? ' bonus' : ` range-${Math.ceil(number / 10)}`} reveal`;
}

const wait = milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds));

async function runDraw() {
  if (drawing) return;
  drawing = true;
  drawButton.disabled = true;
  drawButton.querySelector('strong').textContent = '추첨 중...';
  const result = createDraw();
  [...mainBalls, bonusBall].forEach(ball => { ball.textContent = '·'; ball.className = 'ball empty'; });
  for (let index = 0; index < mainBalls.length; index++) {
    await wait(180);
    setBall(mainBalls[index], result.main[index]);
  }
  await wait(260);
  setBall(bonusBall, result.bonus, true);
  history.unshift({ ...result, at: new Date() });
  history = history.slice(0, 3);
  renderHistory();
  drawCount.textContent = `DRAW ${String(history.length).padStart(2, '0')}`;
  drawButton.disabled = false;
  drawButton.querySelector('strong').textContent = '다시 추첨하기';
  drawing = false;
}

function renderHistory() {
  historyList.innerHTML = history.map(item => `
    <div class="history-item">
      <time>${new Intl.DateTimeFormat('ko-KR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(item.at)}</time>
      <span class="history-numbers">${item.main.map(number => String(number).padStart(2, '0')).join(' · ')}</span>
      <span class="history-bonus">+ ${String(item.bonus).padStart(2, '0')}</span>
    </div>`).join('');
}

function reset() {
  if (drawing) return;
  history = [];
  [...mainBalls, bonusBall].forEach(ball => { ball.textContent = '?'; ball.className = `ball${ball === bonusBall ? ' bonus' : ''} empty`; });
  historyList.innerHTML = '<p class="empty-history">아직 추첨 기록이 없습니다.</p>';
  drawCount.textContent = 'READY';
  drawButton.querySelector('strong').textContent = '번호 추첨하기';
}

drawButton.addEventListener('click', runDraw);
resetButton.addEventListener('click', reset);
