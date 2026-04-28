// ── Sidebar ──────────────────────────────────────────────────────────────────
function openSidebar() {
  document.getElementById('sidebar').classList.add('active');
  document.getElementById('overlay').classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeSidebar() {
  document.getElementById('sidebar').classList.remove('active');
  document.getElementById('overlay').classList.remove('active');
  document.body.style.overflow = '';
}

// ── Navigation ───────────────────────────────────────────────────────────────
function show(id) {
  // hide all sections
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');

  // update nav highlights
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const navEl = document.getElementById('nav-' + id);
  if (navEl) navEl.classList.add('active');

  closeSidebar();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ── Live bar update ───────────────────────────────────────────────────────────
function updateBars() {
  const p = parseFloat(document.getElementById('porosity').value)   || 0;
  const s = parseFloat(document.getElementById('saturation').value) || 0;

  const barSection = document.getElementById('barSection');
  if (p > 0 || s > 0) {
    barSection.style.display = 'block';
    document.getElementById('bar-p').style.width = Math.min(p * 100, 100) + '%';
    document.getElementById('bv-p').textContent  = p ? p.toFixed(2) : '—';
    document.getElementById('bar-s').style.width = Math.min(s * 100, 100) + '%';
    document.getElementById('bv-s').textContent  = s ? s.toFixed(2) : '—';
  } else {
    barSection.style.display = 'none';
  }
}

document.querySelectorAll('#porosity,#saturation').forEach(el => {
  el.addEventListener('input', updateBars);
});

// ── Calculate ─────────────────────────────────────────────────────────────────
async function calculate() {
  const p  = document.getElementById('porosity').value;
  const a  = document.getElementById('area').value;
  const h  = document.getElementById('thickness').value;
  const s  = document.getElementById('saturation').value;

  // hide previous outputs
  hideResults();

  if (!p || !a || !h || !s) {
    showError('⚠️  Please fill in all four fields before calculating.');
    return;
  }

  try {
    const res = await fetch('/calculate', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({
        porosity:   parseFloat(p),
        area:       parseFloat(a),
        thickness:  parseFloat(h),
        saturation: parseFloat(s)
      })
    });

    const data = await res.json();

    if (!res.ok) {
      showError('⚠️  ' + (data.error || 'Calculation failed.'));
      return;
    }

    // Result box
    const resultBox = document.getElementById('result');
    document.getElementById('result-val').textContent     = Number(data.oil_estimate).toLocaleString();
    document.getElementById('result-formula').textContent = data.formula;
    resultBox.style.display = 'block';

    // Classification
    const classBox = document.getElementById('classify');
    classBox.className       = 'classify-box ' + data.level;
    document.getElementById('classify-text').textContent = data.classification;
    classBox.style.display   = 'block';

    // Metrics
    document.getElementById('m-pore').textContent = Number(data.pore_volume).toLocaleString();
    document.getElementById('m-sat').textContent  = (parseFloat(s) * 100).toFixed(0) + '%';
    document.getElementById('metrics').style.display = 'grid';

  } catch (err) {
    showError('❌  Network error — make sure Flask is running.');
    console.error(err);
  }
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function hideResults() {
  ['result','classify','metrics','error'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  });
}

function showError(msg) {
  const el = document.getElementById('error');
  el.textContent = msg;
  el.style.display = 'block';
}

function clearInputs() {
  ['porosity','area','thickness','saturation'].forEach(id => {
    document.getElementById(id).value = '';
  });
  hideResults();
  document.getElementById('barSection').style.display = 'none';
}

// ── Enter key ─────────────────────────────────────────────────────────────────
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && document.activeElement.tagName === 'INPUT') {
    calculate();
  }
});
