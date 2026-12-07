// ---------------------------------------------------------
// INTERACTIVE LEARNING ROADMAP
// ---------------------------------------------------------

async function renderRoadmapView() {
  const container = document.getElementById('view-roadmap');
  if (!container) return;

  const [passed, allLevels] = await Promise.all([Api.getProgress(), Api.getLevels()]);
  const passedIds = passed.passed || [];
  const roadmapTracks = TRACKS.map(track => {
    const levels = track.levelIds
      .map(id => allLevels.find(level => String(level.id) === String(id)))
      .filter(Boolean);
    const completed = levels.filter(level => passedIds.includes(level.id)).length;
    return { ...track, levels, completed, percent: levels.length ? Math.round(completed / levels.length * 100) : 0 };
  });
  const total = roadmapTracks.reduce((sum, track) => sum + track.levels.length, 0);
  const completed = roadmapTracks.reduce((sum, track) => sum + track.completed, 0);
  const nextLevel = roadmapTracks.flatMap(track => track.levels).find(level => !passedIds.includes(level.id));

  container.innerHTML = `
    <main class="max-w-5xl mx-auto px-4 py-7 sm:py-10 space-y-7">
      <section class="relative overflow-hidden rounded-3xl border border-indigo-500/20 bg-gradient-to-br from-slate-900 via-indigo-950/50 to-slate-900 p-6 sm:p-8 shadow-2xl">
        <div class="absolute -right-12 -top-16 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none"></div>
        <div class="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div class="max-w-2xl space-y-3">
            <div class="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-[11px] font-semibold text-cyan-200">
              <span>🗺️</span><span>เส้นทางการเรียนรู้</span><span class="text-cyan-500">•</span><span>Workflow Automation</span>
            </div>
            <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">จากพื้นฐาน สู่ Workflow ที่ทำงานได้จริง</h1>
            <p class="text-sm leading-relaxed text-slate-300">เลือกเดินตามเส้นทางทีละขั้น หรือข้ามไปสำรวจหัวข้อที่สนใจได้ ความคืบหน้าจะบันทึกจากผลการผ่านด่านของคุณ</p>
          </div>
          <div class="relative flex items-center gap-4 rounded-2xl border border-slate-700/80 bg-slate-950/70 px-4 py-3 sm:min-w-52">
            <div class="flex h-14 w-14 items-center justify-center rounded-full border-4 border-emerald-400/70 bg-emerald-400/10 text-sm font-bold text-emerald-300">${total ? Math.round(completed / total * 100) : 0}%</div>
            <div><div class="text-xs font-semibold text-white">ความคืบหน้าทั้งหมด</div><div class="mt-1 text-[11px] text-slate-400">${completed} จาก ${total} ด่าน</div></div>
          </div>
        </div>
        <div class="relative mt-5 h-2 overflow-hidden rounded-full bg-slate-800"><div class="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-all" style="width:${total ? completed / total * 100 : 0}%"></div></div>
      </section>

      <section class="grid gap-4 lg:grid-cols-[minmax(0,1fr)_260px]">
        <div class="space-y-4">
          ${roadmapTracks.map((track, trackIndex) => {
            const nextInTrack = track.levels.find(level => !passedIds.includes(level.id));
            return `
              <article class="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/80 p-4 sm:p-5">
                ${trackIndex < roadmapTracks.length - 1 ? '<div class="absolute bottom-0 left-[2.25rem] top-[4.5rem] w-px bg-gradient-to-b from-indigo-400/40 to-slate-800 lg:left-[2.45rem]"></div>' : ''}
                <div class="relative flex flex-col gap-4 sm:flex-row sm:items-start">
                  <div class="z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-indigo-400/25 bg-indigo-500/10 text-2xl">${track.icon}</div>
                  <div class="min-w-0 flex-1">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                      <div><div class="flex items-center gap-2"><h2 class="font-bold text-white">${escapeHtml(track.name)}</h2><span class="text-[10px] text-slate-500">เส้นทาง ${String(trackIndex + 1).padStart(2, '0')}</span></div><p class="mt-1 text-xs text-slate-400">${escapeHtml(track.desc)}</p></div>
                      <span class="rounded-full border ${track.percent === 100 ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : 'border-slate-700 bg-slate-950 text-slate-400'} px-2.5 py-1 text-[10px] font-semibold">${track.completed}/${track.levels.length} ผ่าน</span>
                    </div>
                    <div class="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-800"><div class="h-full rounded-full bg-emerald-500 transition-all" style="width:${track.percent}%"></div></div>
                    <div class="relative mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
                      ${track.levels.map((level, levelIndex) => {
                        const isPassed = passedIds.includes(level.id);
                        const isNext = nextLevel && String(nextLevel.id) === String(level.id);
                        const stateClass = isPassed
                          ? 'border-emerald-500/30 bg-emerald-950/30 text-emerald-200 hover:border-emerald-400/60'
                          : isNext
                            ? 'border-amber-400/50 bg-amber-950/30 text-amber-100 shadow-lg shadow-amber-950/20 hover:border-amber-300'
                            : 'border-slate-800 bg-slate-950/70 text-slate-300 hover:border-indigo-400/40 hover:bg-slate-900';
                        const levelId = typeof level.id === 'string' ? `'${level.id}'` : level.id;
                        return `<button onclick="switchView('practice', ${levelId})" class="group min-h-[76px] rounded-xl border p-2.5 text-left transition ${stateClass}" title="เปิดด่าน: ${escapeHtml(level.title)}"><span class="flex items-center justify-between gap-1 text-[10px] text-slate-500"><span>ขั้น ${levelIndex + 1}</span><span>${isPassed ? '✓ ผ่านแล้ว' : isNext ? '← เริ่มต่อ' : DIFFICULTY_STARS[level.difficulty] || '★☆☆'}</span></span><span class="mt-1 block truncate text-xs font-semibold">${escapeHtml(level.shortName)}</span></button>`;
                      }).join('')}
                    </div>
                    ${nextInTrack ? `<button onclick="switchView('practice', ${typeof nextInTrack.id === 'string' ? `'${nextInTrack.id}'` : nextInTrack.id})" class="mt-3 text-[11px] font-semibold text-cyan-300 hover:text-cyan-200">▶ เรียนต่อในเส้นทางนี้ <span aria-hidden="true">→</span></button>` : '<div class="mt-3 text-[11px] font-semibold text-emerald-300">✓ จบเส้นทางนี้แล้ว</div>'}
                  </div>
                </div>
              </article>
            `;
          }).join('')}
        </div>

        <aside class="h-fit rounded-2xl border border-slate-800 bg-slate-900/80 p-5 lg:sticky lg:top-5">
          <div class="text-[11px] font-bold uppercase tracking-wider text-slate-500">จุดหมายถัดไป</div>
          ${nextLevel ? `<div class="mt-4 flex items-start gap-3"><div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-xl">👉</div><div><div class="text-sm font-bold text-white">${escapeHtml(nextLevel.shortName)}</div><div class="mt-1 text-[11px] text-slate-400">${escapeHtml(TRACKS.find(track => track.id === nextLevel.track)?.name || '')}</div></div></div><p class="mt-3 text-xs leading-relaxed text-slate-400">${escapeHtml(nextLevel.title)}</p><button onclick="switchView('practice', ${typeof nextLevel.id === 'string' ? `'${nextLevel.id}'` : nextLevel.id})" class="mt-4 w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-950/40 transition hover:bg-indigo-500">เริ่มเรียนต่อ →</button>` : '<div class="mt-4 rounded-xl border border-emerald-500/20 bg-emerald-950/20 p-4 text-sm font-semibold text-emerald-300">🎉 ผ่านครบทุกเส้นทางแล้ว!</div>'}
          <div class="mt-5 border-t border-slate-800 pt-4"><div class="text-[11px] font-bold text-slate-300">วิธีใช้แผนที่</div><ul class="mt-2 space-y-2 text-[11px] leading-relaxed text-slate-400"><li>✓ สีเขียว: ผ่านแล้ว</li><li>← สีเหลือง: ด่านแนะนำถัดไป</li><li>กดด่านอื่นเพื่อเลือกเรียนตามความสนใจ</li></ul></div>
        </aside>
      </section>
    </main>
  `;
}
