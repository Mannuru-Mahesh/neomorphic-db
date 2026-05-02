// ── THEME ─────────────────────────────────────────────────────────────────────
const html = document.documentElement;
const themeBtn = document.getElementById('theme-toggle');
let darkMode = false;
themeBtn.addEventListener('click', () => {
  darkMode = !darkMode;
  html.setAttribute('data-theme', darkMode ? 'dark' : 'light');
});

// ── SIDEBAR TOGGLE ────────────────────────────────────────────────────────────
document.getElementById('sidebar-toggle').addEventListener('click', () => {
  document.getElementById('sidebar').classList.toggle('collapsed');
});

// ── NAV ITEMS ─────────────────────────────────────────────────────────────────
document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', e => {
    e.preventDefault();
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    item.classList.add('active');
    document.querySelector('.page-title h1').textContent = item.querySelector('span:not(.badge)').textContent;
  });
});

// ── ANIMATED COUNTERS ─────────────────────────────────────────────────────────
function animateCounter(el) {
  const target = parseInt(el.dataset.target);
  const suffix = el.dataset.suffix || '';
  const prefix = el.textContent.startsWith('$') ? '$' : '';
  const duration = 1400;
  const start = performance.now();
  const update = (now) => {
    const p = Math.min((now - start) / duration, 1);
    const ease = 1 - Math.pow(1 - p, 3);
    const val = Math.floor(ease * target);
    el.textContent = prefix + val.toLocaleString() + suffix;
    if (p < 1) requestAnimationFrame(update);
  };
  requestAnimationFrame(update);
}
document.querySelectorAll('.stat-value[data-target]').forEach(animateCounter);

// ── SPARKLINES ────────────────────────────────────────────────────────────────
function drawSparkline(containerId, data, color) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 80 40');
  svg.style.cssText = 'width:100%;height:100%;';
  const max = Math.max(...data), min = Math.min(...data);
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * 80;
    const y = 40 - ((v - min) / (max - min || 1)) * 35;
    return `${x},${y}`;
  }).join(' ');
  const poly = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
  poly.setAttribute('points', pts);
  poly.setAttribute('fill', 'none');
  poly.setAttribute('stroke', color);
  poly.setAttribute('stroke-width', '2.5');
  poly.setAttribute('stroke-linecap', 'round');
  poly.setAttribute('stroke-linejoin', 'round');
  svg.appendChild(poly);
  container.appendChild(svg);
}
drawSparkline('spark-revenue', [30,45,28,60,52,70,65,80,72,84], '#6c63ff');
drawSparkline('spark-users', [50,55,48,60,70,65,78,72,80,85], '#43e97b');
drawSparkline('spark-orders', [80,70,75,60,65,55,60,50,55,48], '#fa8231');
drawSparkline('spark-growth', [10,14,12,18,16,20,19,22,21,24], '#a18cd1');

// ── REVENUE LINE CHART ────────────────────────────────────────────────────────
const revenueCanvas = document.getElementById('revenue-chart');
const rCtx = revenueCanvas.getContext('2d');

const chartDatasets = {
  7:  { labels: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'], data: [5200,6800,4900,7200,6100,8400,7800] },
  30: { labels: ['W1','W2','W3','W4','W5'], data: [18000,24000,20000,28000,22000] },
  90: { labels: ['Jan','Feb','Mar'], data: [62000,74000,84000] },
};
let currentRange = 7;

function drawRevenueChart(range) {
  const { labels, data } = chartDatasets[range];
  const W = revenueCanvas.offsetWidth || 600;
  const H = 200;
  revenueCanvas.width = W;
  revenueCanvas.height = H;
  rCtx.clearRect(0, 0, W, H);

  const isDark = html.getAttribute('data-theme') === 'dark';
  const textColor = isDark ? '#8890b0' : '#a0a5b8';
  const gridColor = isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)';

  const padL = 48, padR = 20, padT = 16, padB = 32;
  const gW = W - padL - padR, gH = H - padT - padB;
  const max = Math.max(...data) * 1.1, min = 0;
  const toX = i => padL + (i / (data.length - 1)) * gW;
  const toY = v => padT + gH - ((v - min) / (max - min)) * gH;

  // Grid lines
  const ticks = 4;
  rCtx.font = '11px Inter';
  rCtx.fillStyle = textColor;
  for (let i = 0; i <= ticks; i++) {
    const v = (max / ticks) * i;
    const y = toY(v);
    rCtx.beginPath(); rCtx.moveTo(padL, y); rCtx.lineTo(W - padR, y);
    rCtx.strokeStyle = gridColor; rCtx.lineWidth = 1; rCtx.stroke();
    rCtx.fillText('$' + Math.round(v / 1000) + 'k', 0, y + 4);
  }

  // Gradient fill
  const grad = rCtx.createLinearGradient(0, padT, 0, H - padB);
  grad.addColorStop(0, 'rgba(108,99,255,0.25)');
  grad.addColorStop(1, 'rgba(108,99,255,0)');
  rCtx.beginPath();
  rCtx.moveTo(toX(0), toY(data[0]));
  for (let i = 1; i < data.length; i++) {
    const cx = (toX(i - 1) + toX(i)) / 2;
    rCtx.bezierCurveTo(cx, toY(data[i-1]), cx, toY(data[i]), toX(i), toY(data[i]));
  }
  rCtx.lineTo(toX(data.length - 1), H - padB);
  rCtx.lineTo(toX(0), H - padB);
  rCtx.closePath();
  rCtx.fillStyle = grad;
  rCtx.fill();

  // Line
  rCtx.beginPath();
  rCtx.moveTo(toX(0), toY(data[0]));
  for (let i = 1; i < data.length; i++) {
    const cx = (toX(i - 1) + toX(i)) / 2;
    rCtx.bezierCurveTo(cx, toY(data[i-1]), cx, toY(data[i]), toX(i), toY(data[i]));
  }
  rCtx.strokeStyle = '#6c63ff';
  rCtx.lineWidth = 2.5;
  rCtx.lineJoin = 'round';
  rCtx.stroke();

  // Dots + labels
  data.forEach((v, i) => {
    const x = toX(i), y = toY(v);
    rCtx.beginPath(); rCtx.arc(x, y, 4, 0, Math.PI * 2);
    rCtx.fillStyle = '#fff'; rCtx.fill();
    rCtx.strokeStyle = '#6c63ff'; rCtx.lineWidth = 2; rCtx.stroke();
    rCtx.fillStyle = textColor; rCtx.textAlign = 'center';
    rCtx.fillText(labels[i], x, H - 8);
  });
}

document.querySelectorAll('.chart-tab').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.chart-tab').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentRange = parseInt(btn.dataset.range);
    drawRevenueChart(currentRange);
  });
});

window.addEventListener('resize', () => drawRevenueChart(currentRange));
setTimeout(() => drawRevenueChart(currentRange), 100);

// ── DONUT CHART ───────────────────────────────────────────────────────────────
const donutCanvas = document.getElementById('donut-chart');
const dCtx = donutCanvas.getContext('2d');
const donutData = [
  { label: 'Organic', value: 42, color: '#6c63ff' },
  { label: 'Direct', value: 28, color: '#f857a6' },
  { label: 'Social', value: 18, color: '#43e97b' },
  { label: 'Referral', value: 12, color: '#fa8231' },
];
function drawDonut() {
  const W = 160, cx = W/2, cy = W/2, r = 58, inner = 36;
  donutCanvas.width = W; donutCanvas.height = W;
  dCtx.clearRect(0, 0, W, W);
  let start = -Math.PI / 2;
  const total = donutData.reduce((a, d) => a + d.value, 0);
  donutData.forEach(d => {
    const angle = (d.value / total) * Math.PI * 2;
    dCtx.beginPath();
    dCtx.moveTo(cx, cy);
    dCtx.arc(cx, cy, r, start, start + angle);
    dCtx.closePath();
    dCtx.fillStyle = d.color;
    dCtx.fill();
    start += angle;
  });
  // Inner hole
  dCtx.beginPath();
  dCtx.arc(cx, cy, inner, 0, Math.PI * 2);
  const isDark = html.getAttribute('data-theme') === 'dark';
  dCtx.fillStyle = isDark ? '#1e2235' : '#e0e5ec';
  dCtx.fill();
  // Center text
  dCtx.fillStyle = isDark ? '#d4d8f0' : '#31344b';
  dCtx.font = 'bold 16px Space Grotesk';
  dCtx.textAlign = 'center';
  dCtx.fillText('100%', cx, cy + 6);
}
drawDonut();

// Legend
const legendEl = document.getElementById('donut-legend');
donutData.forEach(d => {
  const item = document.createElement('div'); item.className = 'legend-item';
  item.innerHTML = `<div class="legend-dot-label"><div class="legend-dot" style="background:${d.color}"></div><span>${d.label}</span></div><span class="legend-val">${d.value}%</span>`;
  legendEl.appendChild(item);
});

// Re-draw donut on theme change
themeBtn.addEventListener('click', () => { setTimeout(drawDonut, 50); setTimeout(() => drawRevenueChart(currentRange), 50); });

// ── ACTIVITY FEED ─────────────────────────────────────────────────────────────
const activities = [
  { name: 'Arun K.', msg: 'placed a new order <span>#ORD-4821</span>', time: '2 min ago', color: '#6c63ff', init: 'A' },
  { name: 'Priya M.', msg: 'upgraded to <span>Pro Plan</span>', time: '18 min ago', color: '#f857a6', init: 'P' },
  { name: 'Rohan S.', msg: 'submitted a support ticket <span>#TKT-204</span>', time: '45 min ago', color: '#fa8231', init: 'R' },
  { name: 'Sneha T.', msg: 'joined as a new <span>member</span>', time: '1h ago', color: '#43e97b', init: 'S' },
  { name: 'Dev B.', msg: 'exported the <span>Q1 Report</span>', time: '3h ago', color: '#a18cd1', init: 'D' },
];
const actList = document.getElementById('activity-list');
activities.forEach(a => {
  const el = document.createElement('div'); el.className = 'activity-item';
  el.innerHTML = `
    <div class="activity-avatar" style="background:${a.color}">${a.init}</div>
    <div class="activity-body">
      <div class="activity-msg"><strong>${a.name}</strong> ${a.msg}</div>
      <div class="activity-time">${a.time}</div>
    </div>`;
  actList.appendChild(el);
});

// ── GOALS / PROGRESS ──────────────────────────────────────────────────────────
const goals = [
  { name: 'Revenue Target', pct: 72, color: 'linear-gradient(90deg,#6c63ff,#a78bfa)' },
  { name: 'New Users', pct: 58, color: 'linear-gradient(90deg,#f857a6,#ff6b9d)' },
  { name: 'Customer Retention', pct: 85, color: 'linear-gradient(90deg,#43e97b,#38f9d7)' },
  { name: 'Support SLA', pct: 91, color: 'linear-gradient(90deg,#fa8231,#f7971e)' },
];
const goalsList = document.getElementById('goals-list');
goals.forEach(g => {
  const el = document.createElement('div'); el.className = 'goal-item';
  el.innerHTML = `
    <div class="goal-header">
      <span class="goal-name">${g.name}</span>
      <span class="goal-pct" style="color:${g.color.includes('6c63') ? '#6c63ff' : g.color.includes('f857') ? '#f857a6' : g.color.includes('43e9') ? '#43e97b' : '#fa8231'}">${g.pct}%</span>
    </div>
    <div class="goal-track">
      <div class="goal-fill" style="width:0%;background:${g.color}"></div>
    </div>`;
  goalsList.appendChild(el);
});
// Animate bars
setTimeout(() => {
  document.querySelectorAll('.goal-fill').forEach((bar, i) => {
    bar.style.width = goals[i].pct + '%';
  });
}, 300);

// ── MINI CALENDAR ─────────────────────────────────────────────────────────────
let calDate = new Date(2026, 4, 1); // May 2026
const eventDays = [3, 8, 15, 21, 28];

function buildCalendar() {
  const cal = document.getElementById('calendar');
  const year = calDate.getFullYear(), month = calDate.getMonth();
  document.getElementById('cal-month-label').textContent =
    calDate.toLocaleString('default', { month: 'long' }) + ' ' + year;

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date();

  cal.innerHTML = `
    <div class="cal-days-header">
      ${['S','M','T','W','T','F','S'].map(d=>`<div>${d}</div>`).join('')}
    </div>
    <div class="cal-days" id="cal-days-grid"></div>`;

  const grid = cal.querySelector('#cal-days-grid');

  // Previous month trailing days
  const prevDays = new Date(year, month, 0).getDate();
  for (let i = firstDay - 1; i >= 0; i--) {
    const d = document.createElement('div');
    d.className = 'cal-day other-month';
    d.textContent = prevDays - i;
    grid.appendChild(d);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const d = document.createElement('div');
    d.className = 'cal-day';
    if (day === today.getDate() && month === today.getMonth() && year === today.getFullYear()) d.classList.add('today');
    if (eventDays.includes(day)) d.classList.add('has-event');
    d.textContent = day;
    grid.appendChild(d);
  }

  // Next month leading days
  const totalCells = Math.ceil((firstDay + daysInMonth) / 7) * 7;
  let next = 1;
  for (let i = firstDay + daysInMonth; i < totalCells; i++) {
    const d = document.createElement('div');
    d.className = 'cal-day other-month';
    d.textContent = next++;
    grid.appendChild(d);
  }
}

document.getElementById('cal-prev').addEventListener('click', () => { calDate.setMonth(calDate.getMonth() - 1); buildCalendar(); });
document.getElementById('cal-next').addEventListener('click', () => { calDate.setMonth(calDate.getMonth() + 1); buildCalendar(); });
buildCalendar();
