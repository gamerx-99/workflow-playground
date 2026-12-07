// Layout and feedback around the existing editor; checking and simulation stay in shared/.
function renderTechCrew() {
  const crew = ['Workflow Architect','Trigger Specialist','Data Engineer','API Developer','AI Robot','Condition Expert','Loop Specialist','Webhook Messenger','Security Guardian','Cloud Engineer','Schedule Expert','Chatbot Helper','Spreadsheet Analyst','Bug Fixer','Deploy Specialist','Workflow Mentor'];
  return `<details class="tech-crew"><summary><div><h2>n8n Tech Crew</h2><p>รู้จักทีม Chibi 3D ทั้ง 16 ตัว สำหรับโลกของ Workflow Automation</p></div>${uiIcon('chevron-down')}</summary><div class="tech-crew-grid">${crew.map((name,i)=>{const number=String(i+1).padStart(2,'0');return `<figure><img src="assets/chibi/chibi-${number}.png" width="256" height="256" alt="${name} ตัวละคร Chibi 3D" loading="lazy"><figcaption>${number} ${name}</figcaption><a href="assets/chibi/chibi-${number}.png" download="n8n-chibi-${number}.png">ดาวน์โหลด PNG</a></figure>`;}).join('')}</div></details>`;
}
function isPracticeDocked() {
  return currentAppMode === 'practice' && window.innerWidth >= 1200;
}
function practiceMentor() {
  return `<div class="practice-mentor"><img src="assets/chibi/chibi-16.png" width="80" height="80" alt="Chibi ผู้ช่วยสอน Workflow"><div><b>ติดตรงไหนไหม?</b><p>ลองจำลองก่อนส่งตรวจ<br>เพื่อดูข้อมูลทีละขั้นนะ</p></div></div>`;
}
function showPracticeInspectorEmpty() {
  if (!isPracticeDocked()) return;
  const panel = document.getElementById('block-popover');
  panel.classList.remove('hidden');
  panel.classList.add('inspector-empty');
  document.getElementById('block-popover-title').textContent = 'ตั้งค่าบล็อก';
  document.getElementById('popover-wire-btn').classList.add('hidden');
  document.getElementById('inspector-content').innerHTML = `<div class="practice-empty-inspector">${uiIcon('settings',32)}<h3>เลือกบล็อกบนกระดาน</h3><p>ดูและแก้ไขข้อมูลของบล็อก<br>รวมถึงตัวแปรที่ต้องส่งต่อได้ที่นี่</p></div>`;
}
function renderPracticeOverview(level) {
  const overview = document.getElementById('practice-overview');
  if (!overview) return;
  const ordinal = TRACKS.flatMap(t=>t.levelIds).findIndex(id=>String(id)===String(level.id));
  overview.innerHTML = `<div><p>หน้าแรก / เส้นทางการเรียนรู้ / ${escapeHtml(level.shortName || 'ด่านสร้างเอง')}</p><h1><span class="practice-heading-desktop">พื้นที่ฝึกทำ Workflow</span><span class="practice-heading-mobile">${escapeHtml(level.shortName || 'ด่านสร้างเอง')}</span></h1></div><div class="practice-heading-actions"><span class="practice-badge">${ordinal >= 0 ? `${ordinal+1} / ${LEVELS.length} ด่าน` : 'ด่านสร้างเอง'}</span><button class="lab-button" onclick="openLevelPicker()">${uiIcon('tourist-map')} เลือกด่าน</button><button class="lab-button" onclick="switchView('roadmap')">${uiIcon('arrow-right')} กลับ Roadmap</button></div>`;
  document.getElementById('practice-canvas-title').textContent = level.shortName || 'กระดาน Workflow';
  renderPracticeObjectives(level);
  renderPracticeResults(null);
  showPracticeInspectorEmpty();
}
function renderPracticeObjectives(level) {
  document.getElementById('practice-objectives')?.remove();
  const checks = level.checks || (level.template ? deriveChecks(level, BLOCK_CATALOG) : []);
  const blocks = [...new Set(checks.filter(c=>c.type==='block').map(c=>c.block))];
  const objectives = document.createElement('section');
  objectives.id = 'practice-objectives';
  objectives.className = 'practice-objectives';
  objectives.innerHTML = `<h3>บล็อกที่ต้องใช้ในด่านนี้</h3><ol>${blocks.map((type,i)=>{const def=BLOCK_CATALOG.find(b=>b.type===type);return `<li><span>${String(i+1).padStart(2,'0')}</span>${escapeHtml(def?.cleanTitle || def?.title || type)}</li>`;}).join('')}</ol>`;
  const mission = document.querySelector('#mission-sidebar-content > div > div');
  if (mission) mission.append(objectives);
}

function setPracticeResultsExpanded(expanded) {
  const content = document.getElementById('practice-run-content');
  const toggle = document.getElementById('practice-results-toggle');
  if (!content || !toggle) return;
  content.hidden = !expanded;
  document.getElementById('practice-results').classList.toggle('is-collapsed', !expanded);
  toggle.setAttribute('aria-expanded', String(expanded));
  toggle.textContent = expanded ? 'พับผลการจำลอง' : 'แสดงผลการจำลอง';
}
function togglePracticeResults() {
  const content = document.getElementById('practice-run-content');
  if (content) setPracticeResultsExpanded(content.hidden);
}
function renderPracticeResults(run) {
  const content = document.getElementById('practice-run-content');
  if (!content) return;
  if (!run) {
    content.innerHTML = `<div class="practice-run-empty">${uiIcon('play',24)}<div><b>พร้อมลอง Workflow ของคุณหรือยัง?</b><p>ต่อบล็อกและตั้งค่าให้ครบ แล้วกด “จำลองการทำงาน”<br>ผลลัพธ์จริงจะแสดงที่นี่ โดยยังไม่ส่งข้อมูลออกไปภายนอก</p></div><button class="lab-button" onclick="openRunModal()">เริ่มจำลอง</button></div>`;
    setPracticeResultsExpanded(false);
    return;
  }
  const warnings = run.warnings || [];
  content.innerHTML = `<div class="practice-run-summary"><span class="practice-badge ${warnings.length?'has-warning':'is-success'}">${warnings.length?'มีข้อควรแก้ไข':'จำลองเสร็จแล้ว'}</span><span>${run.steps.length} ขั้นตอน • ${run.sheets.length} งานตาราง • ${run.messages.length} ข้อความ</span></div>
    ${warnings.map(w=>`<p class="practice-warning">${uiIcon('triangle-alert')} ${escapeHtml(w)}</p>`).join('')}
    <ol class="practice-run-steps">${run.steps.map(s=>`<li><span>${uiIcon(s.warnings.length?'triangle-alert':'success')}</span><details><summary>${s.order}. ${escapeHtml(s.title)}</summary><div data-preserve-emoji>${escapeHtml(s.output)}<br><b>ตัวแปรที่ส่งต่อ</b><pre>${escapeHtml(JSON.stringify(s.produced,null,2))}</pre></div></details></li>`).join('')}</ol>
    ${run.messages.map(m=>`<div class="practice-output"><b>ข้อความแจ้งเตือนจำลอง</b><p data-preserve-emoji>${escapeHtml(m.text)}</p></div>`).join('')}`;
  setPracticeResultsExpanded(true);
}
window.addEventListener('DOMContentLoaded', () => {
  const workspace = document.getElementById('view-workspace');
  const overview = document.createElement('section');
  overview.id = 'practice-overview';
  overview.className = 'practice-only practice-overview';
  workspace.prepend(overview);
  const layout = document.getElementById('workspace-viewport').parentElement;
  layout.id = 'workspace-layout';
  const viewport = document.getElementById('workspace-viewport');
  const center = document.createElement('div');
  center.id = 'workspace-center';
  viewport.before(center);
  const heading = document.createElement('div');
  heading.className = 'practice-only practice-canvas-heading';
  heading.innerHTML = `<div><h2 id="practice-canvas-title">กระดาน Workflow</h2><p>ลากบล็อกมาต่อกัน แล้วดูข้อมูลไหลทีละขั้น</p></div><button class="lab-button" onclick="centerCanvasViewByButton()">${uiIcon('goal-target')} จัดกลาง</button>`;
  center.append(heading,viewport);
  const results = document.createElement('section');
  results.id = 'practice-results';
  results.className = 'practice-only practice-results';
  results.setAttribute('aria-label','ผลการจำลองการทำงาน');
  results.innerHTML = '<div class="practice-results-heading"><h2>ผลการจำลองการทำงาน</h2><button id="practice-results-toggle" class="practice-results-toggle" aria-controls="practice-run-content" aria-expanded="false" onclick="togglePracticeResults()">แสดงผลการจำลอง</button></div><div id="practice-run-content" aria-live="polite" hidden></div>';
  center.append(results);
  const inspector = document.getElementById('block-popover');
  const mentor = document.createElement('div');
  mentor.className = 'practice-mentor-dock';
  mentor.innerHTML = practiceMentor();
  inspector.append(mentor);
  layout.append(inspector);
  renderPracticeResults(null);
  window.addEventListener('resize', () => {
    if (currentAppMode !== 'practice') return;
    if (isPracticeDocked() && !selectedNodeId) showPracticeInspectorEmpty();
    else if (!isPracticeDocked() && !selectedNodeId) document.getElementById('block-popover').classList.add('hidden');
  });
});

function fitPracticeCanvas() {
  if (!isPracticeDocked() || !nodes.length) return;
  const vp = document.getElementById('workspace-viewport');
  let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
  for (const n of nodes) {
    const el = document.getElementById(`node-el-${n.id}`);
    minX=Math.min(minX,n.x); minY=Math.min(minY,n.y);
    maxX=Math.max(maxX,n.x+(el?.offsetWidth||250)); maxY=Math.max(maxY,n.y+(el?.offsetHeight||160));
  }
  canvasZoom = Math.max(.5, Math.min(1,(vp.clientWidth-64)/(maxX-minX),(vp.clientHeight-100)/(maxY-minY)));
  applyZoom();
}
