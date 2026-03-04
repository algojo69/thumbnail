const steps = [
  { id: 1, name: 'Topik & Niche', icon: 'sparkles' },
  { id: 2, name: 'Judul Viral', icon: 'type' },
  { id: 3, name: 'Hook Pembuka', icon: 'anchor' },
  { id: 4, name: 'Outline & Format', icon: 'list' },
  { id: 5, name: 'Naskah Storyboard', icon: 'clapperboard' },
  { id: 6, name: 'Konsep Visual', icon: 'image' },
  { id: 7, name: 'Caption & SEO', icon: 'hash' }
];

const state = {
  currentStep: 1,
  maxStep: 1,
  dismissError: false,
  projectData: {
    niche: 'Education',
    topic: '',
    audience: '',
    tone: 'Edukatif',
    titles: [],
    hooks: [],
    format: 'YouTube Long Video',
    outline: '',
    script: '',
    thumbnailPrompt: { mainText: '', subText: '', visualPrompt: '', designReasoning: '' },
    thumbnailImage: '',
    captions: { instagram: '', tiktok: '', youtube: '' }
  }
};

const niches = ['Film & Animation','Autos & Vehicles','Music','Pets & Animals','Sports','Travel & Events','Gaming','People & Blogs','Comedy','Entertainment','News & Politics','How-to & Style','Education','Science & Technology','Nonprofits & Activism'];
const tones = ['Mind-Blowing','Edukatif','Sejarah','Dokumenter','Analitis','Informatif','Tutorial','How-To','Storytelling','Naratif','Misteri','Horror','True Crime','Investigatif','Emosional','Inspiratif','Motivational','Reflektif','Filosofis','Kontemplatif','Relatable','Santai','Podcast / Ngobrol','Komedi','Satir','Sarkastik','Kontroversial','Konfrontatif','Persuasif','Hard Selling','Soft Selling','Review','Opini','Kritik','Commentary','News-Style','Breaking News','Formal','Semi-Formal','Kasual'];

function personaPrefix(persona, task) {
  const { niche, format } = state.projectData;
  return `BERTINDAK SEBAGAI: ${persona}. TUGAS: ${task}. KONTEKS: Niche=${niche}, Format=${format}.`;
}

function getRatioConfig(format) {
  const safeFormat = format || 'YouTube Long Video';
  if (safeFormat.includes('TikTok') || safeFormat.includes('Reels')) return { class: 'aspect-9-16', label: '9:16 Vertical', api: '9:16' };
  if (safeFormat.includes('Carousel')) return { class: 'aspect-3-4', label: '3:4 Portrait', api: '3:4' };
  return { class: 'aspect-16-9', label: '16:9 Widescreen', api: '16:9' };
}

const indicator = document.getElementById('stepIndicator');
const main = document.getElementById('appMain');
const overlay = document.getElementById('loadingOverlay');
const toast = document.getElementById('toast');
const status = document.getElementById('globalStatus');

function setLoading(v) { overlay.classList.toggle('hidden', !v); status.textContent = v ? 'Running Persona...' : 'Ready'; }
function showToast(msg) { toast.textContent = msg; toast.classList.remove('hidden'); setTimeout(() => toast.classList.add('hidden'), 1600); }
function showError(msg) {
  state.dismissError = false;
  main.insertAdjacentHTML('afterbegin', `<div class="error-box" id="errorBox"><span>${msg}</span><button class="btn ghost" onclick="document.getElementById('errorBox')?.remove()">Dismiss</button></div>`);
}

function gotoStep(step) {
  if (step <= state.maxStep) { state.currentStep = step; render(); }
}

function renderIndicator() {
  indicator.innerHTML = steps.map(s => `<button class="step-btn ${state.currentStep===s.id?'active':''} ${state.maxStep>s.id?'done':''}" ${s.id<=state.maxStep?'':'disabled'} onclick="gotoStep(${s.id})"><i data-lucide="${s.icon}"></i>${s.id}</button>`).join('');
}

function render() {
  renderIndicator();
  main.innerHTML = renderStep();
  if (window.lucide) lucide.createIcons();
}

function nextStep() { state.maxStep = Math.max(state.maxStep, state.currentStep + 1); state.currentStep += 1; render(); }

function renderStep() {
  const d = state.projectData;
  if (state.currentStep === 1) return `
    <section class="card" style="max-width:760px; margin:20px auto; animation: rise .4s ease;">
      <h2>Langkah 1 — Topik & Niche</h2>
      <div class="grid-2">
        <div><label>Niche / Kategori</label><select id="niche">${niches.map(v=>`<option ${d.niche===v?'selected':''}>${v}</option>`).join('')}</select></div>
        <div><label>Tone Naskah</label><select id="tone">${tones.map(v=>`<option ${d.tone===v?'selected':''}>${v}</option>`).join('')}</select></div>
      </div>
      <div class="grid-2" style="margin-top:12px;">
        <div><label>Topik Utama</label><input id="topic" value="${d.topic}" placeholder="contoh: naik motor ke Bali"></div>
        <div><label>Target Audiens</label><input id="audience" value="${d.audience}" placeholder="contoh: pekerja 20-30 tahun"></div>
      </div>
      <div class="btn-row"><button class="btn" onclick="brainstormTitles()">🪄 BRAINSTORM IDE VIRAL</button></div>
    </section>`;

  if (state.currentStep === 2) return `
    <section>
      ${backHeader('Langkah 2 — Judul Viral (Headline Specialist)')}
      <p class="mono" style="color:#a3a3a3">${personaPrefix('Headline Specialist', 'Meracik judul organik anti-template kaku')}</p>
      <div class="list">${d.titles.map((t,i)=>`<div class="card"><div style="display:flex;justify-content:space-between;gap:8px"><strong contenteditable="true" onblur="editTitle(${i}, this.textContent)">${t.text}</strong><span class="badge ${scoreClass(t.score)}">${t.score}%</span></div><small>${t.reason}</small></div>`).join('')}</div>
      <div class="btn-row"><button class="btn" onclick="generateHooks(); nextStep();">Pilih & Lanjut ke Hook</button></div>
    </section>`;

  if (state.currentStep === 3) return `
    <section>
      ${backHeader('Langkah 3 — Hook Pembuka (Attention Engineer)')}
      <p class="mono" style="color:#a3a3a3">${personaPrefix('Attention Engineer', 'Hentikan scrolling dengan pattern interrupt')}</p>
      <div class="grid-3">${d.hooks.map(h=>`<div class="card"><span class="badge warn">${h.type}</span><p>${h.text}</p></div>`).join('')}</div>
      <div class="btn-row"><button class="btn ghost" onclick="generateHooks()">Generate Ulang Hook</button><button class="btn" onclick="generateOutline(); nextStep();">Lanjut ke Outline</button></div>
    </section>`;

  if (state.currentStep === 4) return `
    <section>
      ${backHeader('Langkah 4 — Arsitektur Konten (Content Architect)')}
      <p class="mono" style="color:#a3a3a3">${personaPrefix('Content Architect', 'Bangun kerangka retention berbasis format')}</p>
      <div class="grid-2"><div><label>Format</label><select id="format" onchange="updateFormat(this.value)"><option ${d.format==='TikTok/Reels'?'selected':''}>TikTok/Reels</option><option ${d.format==='YouTube Long Video'?'selected':''}>YouTube Long Video</option><option ${d.format==='Instagram Carousel'?'selected':''}>Instagram Carousel</option><option ${d.format==='Twitter Thread'?'selected':''}>Twitter Thread</option></select></div></div>
      <div style="margin-top:12px"><label>Outline Editor</label><textarea id="outline" class="mono" rows="10">${d.outline}</textarea></div>
      <div class="btn-row"><button class="btn" onclick="saveOutlineAndContinue()">Generate Naskah</button></div>
    </section>`;

  if (state.currentStep === 5) return `
    <section>
      ${backHeader('Langkah 5 — Naskah Storyboard (Master Storyteller & Copywriter)')}
      <p class="mono" style="color:#a3a3a3">${personaPrefix('Master Storyteller & Copywriter', 'Naskah kata-per-kata dengan timestamp scene')}</p>
      <label>Storyboard Script</label>
      <textarea class="mono" style="min-height:420px;" id="scriptArea">${d.script}</textarea>
      <div class="btn-row"><button class="btn ghost" onclick="regenerateScript()">Regenerate</button><button class="btn" onclick="saveScriptAndContinue()">Lanjut Visual</button></div>
    </section>`;

  if (state.currentStep === 6) {
    const ratio = getRatioConfig(d.format);
    return `
    <section>
      ${backHeader('Langkah 6 — Visual Psychologist (Thumbnail & Design)')}
      <p class="mono" style="color:#a3a3a3">${personaPrefix('Visual Psychologist', 'Merancang click-trigger visual dengan teks in-image')}</p>
      <div class="thumbnail-grid">
        <div>
          <div class="preview-shell ${ratio.class}">
            ${d.thumbnailImage ? `<img src="${d.thumbnailImage}" alt="thumbnail" />` : '<div style="display:flex;align-items:center;justify-content:center;height:100%;color:#404040;font-family:JetBrains Mono">Awaiting Visual Output...</div>'}
            <div class="ratio-label mono">${ratio.label}</div>
          </div>
          <div class="card" style="margin-top:14px;"><label>Design Strategy</label><p class="mono" style="color:#a3a3a3">"${d.thumbnailPrompt.designReasoning || 'AI Strategist sedang merancang komposisi visual...'}"</p></div>
        </div>
        <div class="card">
          <div><label>Headline Teks (Auto-Populate)</label><input id="mainText" value="${d.thumbnailPrompt.mainText || ''}" /></div>
          <div style="margin-top:10px"><label>Secondary Text</label><input id="subText" value="${d.thumbnailPrompt.subText || ''}"/></div>
          <div style="margin-top:10px"><label>AI Visual Prompt</label><textarea id="visualPrompt" class="mono" rows="6">${d.thumbnailPrompt.visualPrompt || ''}</textarea></div>
          <div class="btn-row"><button class="btn ghost" onclick="generateNewConcept()">Konsep Baru</button><button class="btn" onclick="renderCurrentVisual()">Render Ulang</button><button class="btn" onclick="generateCaptions(); nextStep();">Lanjut Caption</button></div>
          <small class="mono">API payload aspectRatio: <strong>${ratio.api}</strong></small>
        </div>
      </div>
    </section>`;
  }

  return `
    <section>
      ${backHeader('Langkah 7 — Distribusi (Conversation Starter)')}
      <p class="mono" style="color:#a3a3a3">${personaPrefix('Conversation Starter', 'Caption platform-specific pemicu engagement')}</p>
      <div class="grid-3">
        <div class="card platform"><label>Instagram</label><textarea class="copy-area">${d.captions.instagram}</textarea></div>
        <div class="card platform"><label>TikTok</label><textarea class="copy-area">${d.captions.tiktok}</textarea></div>
        <div class="card platform"><label>YouTube</label><textarea class="copy-area">${d.captions.youtube}</textarea></div>
      </div>
      <div class="btn-row"><button class="btn" onclick="copyAll()">Copy All</button></div>
    </section>`;
}

function backHeader(title) { return `<div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;"><button class="btn ghost" onclick="gotoStep(${state.currentStep-1})">&lt;</button><h2 style="margin:0;">${title}</h2></div>`; }
function scoreClass(score) { return score > 75 ? 'ok' : score > 50 ? 'warn' : 'bad'; }

function brainstormingEngine(topic) {
  const clean = topic || 'ide konten';
  return [
    { text: `Nekat! ${clean} Ini Bikin Saya Nyaris Gagal Total`, score: 89, reason: 'Curiosity gap + emotional risk.' },
    { text: `Jujur Setelah Coba ${clean}: Hasilnya Di Luar Dugaan`, score: 78, reason: 'Authenticity framing meningkatkan CTR.' },
    { text: `${clean}: Hal Kecil yang Ternyata Mengubah Semuanya`, score: 68, reason: 'Open loop yang mendorong klik.' }
  ];
}

async function brainstormTitles() {
  const niche = document.getElementById('niche').value;
  const tone = document.getElementById('tone').value;
  const topic = document.getElementById('topic').value.trim();
  const audience = document.getElementById('audience').value.trim();
  state.projectData = { ...state.projectData, niche, tone, topic, audience };
  if (!topic) return showError('Topik utama wajib diisi sebelum brainstorming.');
  setLoading(true);
  await wait();
  state.projectData.titles = brainstormingEngine(topic);
  setLoading(false);
  nextStep();
}

function editTitle(i, text) { state.projectData.titles[i].text = text; showToast('Judul diperbarui'); }

async function generateHooks() {
  setLoading(true);
  await wait();
  const topic = state.projectData.topic;
  state.projectData.hooks = [
    { type: 'Pattern Interrupt', text: `Stop! Kalau kamu masih menganggap "${topic}" itu biasa, kamu ketinggalan.` },
    { type: 'Negative Bias', text: `99% orang gagal di 3 detik pertama saat bahas ${topic}.` },
    { type: 'Bold Statement', text: `Saya akan buktikan ${topic} bisa mengubah hasilmu minggu ini.` }
  ];
  setLoading(false);
  render();
}

async function generateOutline() {
  setLoading(true); await wait();
  state.projectData.outline = `[HOOK]\n- Pattern interrupt\n\n[SETUP]\n- Problem audiens\n\n[CORE POINTS]\n1. Insight utama\n2. Studi kasus\n3. Implementasi\n\n[CLOSING]\n- CTA komentar/share`;
  setLoading(false);
}

function updateFormat(v) { state.projectData.format = v; render(); }

async function saveOutlineAndContinue() {
  state.projectData.outline = document.getElementById('outline').value;
  await regenerateScript();
  nextStep();
}

async function regenerateScript() {
  setLoading(true); await wait();
  const f = state.projectData.format;
  const dur = f.includes('TikTok') ? '60-90 Detik' : f.includes('YouTube') ? '8-15 Menit' : 'Menyesuaikan format';
  state.projectData.script = `[SCENE 01] -- ⏳ 00:00 -- 🎥 VISUAL: Establishing shot topik -- 🎙️ AUDIO: Hook keras untuk membuka rasa penasaran.\n[SCENE 02] -- ⏳ 00:20 -- 🎥 VISUAL: Data pendukung dan b-roll -- 🎙️ AUDIO: Jelaskan konflik utama audiens.\n[SCENE 03] -- ⏳ 01:10 -- 🎥 VISUAL: Demonstrasi inti -- 🎙️ AUDIO: Step-by-step bernilai tinggi.\n[SCENE 04] -- ⏳ 02:20 -- 🎥 VISUAL: Closing frame CTA -- 🎙️ AUDIO: Ajak komentar dan share.\n\n[FORMAT CONSTRAINT]: ${f} (${dur})`;
  setLoading(false);
  render();
}

function buildImagePrompt() {
  const d = state.projectData;
  const style = d.niche.includes('Technology') ? 'neon modern typography' : d.niche.includes('Horror') ? 'horror red distressed font' : 'high impact bold cinematic typography';
  return `${d.thumbnailPrompt.visualPrompt}, text '${d.thumbnailPrompt.mainText}' as center title in ${style} style, text '${d.thumbnailPrompt.subText}' as subtitle, high quality, 8k resolution`;
}

async function saveScriptAndContinue() {
  state.projectData.script = document.getElementById('scriptArea').value;
  if (!state.projectData.thumbnailPrompt.mainText) autoPopulateThumbnailText();
  await renderCurrentVisual();
  nextStep();
}

function autoPopulateThumbnailText() {
  const title = state.projectData.titles[0]?.text || state.projectData.topic;
  state.projectData.thumbnailPrompt = {
    mainText: title.slice(0, 44),
    subText: `Versi ${state.projectData.tone}`,
    visualPrompt: `Cinematic ${state.projectData.niche.toLowerCase()} scene with dramatic lighting and expressive subject`,
    designReasoning: 'Kontras tinggi + ekspresi wajah + teks utama di tengah untuk click-trigger bawah sadar.'
  };
}

async function generateNewConcept() {
  autoPopulateThumbnailText();
  state.projectData.thumbnailPrompt.mainText = `${state.projectData.thumbnailPrompt.mainText.split('!')[0]}!`;
  await renderCurrentVisual();
}

async function renderCurrentVisual() {
  const ratio = getRatioConfig(state.projectData.format);
  const mainText = document.getElementById('mainText')?.value ?? state.projectData.thumbnailPrompt.mainText;
  const subText = document.getElementById('subText')?.value ?? state.projectData.thumbnailPrompt.subText;
  const visualPrompt = document.getElementById('visualPrompt')?.value ?? state.projectData.thumbnailPrompt.visualPrompt;
  state.projectData.thumbnailPrompt = { ...state.projectData.thumbnailPrompt, mainText, subText, visualPrompt };
  const prompt = buildImagePrompt();
  const payload = { prompt, aspectRatio: ratio.api };
  setLoading(true); await wait();
  state.projectData.thumbnailImage = `https://placehold.co/1280x720/0a0a0a/a3e635/png?text=${encodeURIComponent(mainText + ' | ' + ratio.api)}`;
  state.projectData.thumbnailPrompt.designReasoning = `Payload Imagen dikirim native dengan aspectRatio ${payload.aspectRatio} agar tidak crop CSS.`;
  setLoading(false);
  render();
}

async function generateCaptions() {
  setLoading(true); await wait();
  const title = state.projectData.titles[0]?.text || state.projectData.topic;
  state.projectData.captions = {
    instagram: `${title}\n\nSetuju nggak? Drop opini kamu 👇\n#fyp #${state.projectData.niche.replace(/\s+/g,'').toLowerCase()} #kontenviral`,
    tiktok: `${title} — kamu tim setuju atau enggak? komen sekarang! #tiktokindonesia #viral`,
    youtube: `${title}\n\nDi video ini kita bahas tuntas, mulai dari konteks, strategi, sampai cara praktiknya agar hasil langsung terasa.`
  };
  setLoading(false);
}

function copyAll() {
  const dump = JSON.stringify(state.projectData, null, 2);
  navigator.clipboard.writeText(dump).then(() => showToast('Semua data project tersalin.'));
}

function wait(ms = 600) { return new Promise(r => setTimeout(r, ms)); }

window.gotoStep = gotoStep;
window.brainstormTitles = brainstormTitles;
window.editTitle = editTitle;
window.generateHooks = generateHooks;
window.generateOutline = generateOutline;
window.updateFormat = updateFormat;
window.saveOutlineAndContinue = saveOutlineAndContinue;
window.regenerateScript = regenerateScript;
window.saveScriptAndContinue = saveScriptAndContinue;
window.generateNewConcept = generateNewConcept;
window.renderCurrentVisual = renderCurrentVisual;
window.generateCaptions = generateCaptions;
window.copyAll = copyAll;
window.nextStep = nextStep;

render();
