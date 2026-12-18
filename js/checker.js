let chkLive = [], chkDead = [], chkErr = [], isChecking = false;
async function startChecker() {
    if (isChecking) return;
    const input = document.getElementById('chk-input').value.trim();
    const statusEl = document.getElementById('chk-status');
    if (!input) { document.getElementById('chk-progress-wrap').classList.remove('hidden'); statusEl.innerHTML = `<span class="text-red-400">Please enter UIDs first!</span>`; return; }
    let uids = [...new Set(input.split(/[\n,\s]+/).map(l => (l.match(/(?:id=)?(\d{5,})/) || [])[1]).filter(Boolean))];
    if (!uids.length) { document.getElementById('chk-progress-wrap').classList.remove('hidden'); statusEl.innerHTML = `<span class="text-red-400">No valid UIDs found!</span>`; return; }
    chkLive = []; chkDead = []; chkErr = []; isChecking = true;
    document.getElementById('chk-tot').textContent = uids.length;
    updateCheckerUI();
    const btn = document.getElementById('chk-btn');
    btn.innerHTML = `<i data-lucide="loader-2" class="w-4 h-4 animate-spin"></i> Checking...`;
    lucide.createIcons();
    btn.classList.add('opacity-50', 'pointer-events-none');
    document.getElementById('chk-progress-wrap').classList.remove('hidden');
    let completed = 0;
    const checkOne = async (uid) => {
        try {
            const ctl = new AbortController();
            const timer = setTimeout(() => ctl.abort(), 8000);
            const res = await fetch(`https://graph2.facebook.com/v3.3/${uid}/picture?redirect=0`, { signal: ctl.signal });
            clearTimeout(timer);
            const text = await res.text();
            if (text.toLowerCase().includes('height') && text.toLowerCase().includes('width')) chkLive.push(uid);
            else chkDead.push(uid);
        } catch (e) { chkErr.push(uid); }
        completed++;
        document.getElementById('chk-fill').style.width = `${(completed / uids.length) * 100}%`;
        statusEl.textContent = `Processed ${completed} of ${uids.length}`;
        updateCheckerUI();
    };
    const queue = [...uids];
    await Promise.all(Array(Math.min(10, queue.length)).fill().map(async () => {
        while (queue.length) { await checkOne(queue.shift()); await new Promise(r => setTimeout(r, 100)); }
    }));
    isChecking = false;
    btn.innerHTML = `<i data-lucide="play" class="w-4 h-4"></i> Check Again`;
    lucide.createIcons();
    btn.classList.remove('opacity-50', 'pointer-events-none');
    statusEl.innerHTML = `<span class="text-emerald-400">Check Completed</span>`;
}
function updateCheckerUI() {
    document.getElementById('chk-liv').textContent = chkLive.length;
    document.getElementById('chk-ded').textContent = chkDead.length;
    document.getElementById('chk-err').textContent = chkErr.length;
    const liveOut = document.getElementById('chk-out-live');
    const deadOut = document.getElementById('chk-out-dead');
    liveOut.textContent = chkLive.length ? chkLive.join('\n') : "Waiting...";
    liveOut.className = chkLive.length ? "p-4 bg-[#0a0a0d] flex-1 overflow-y-auto font-mono text-sm text-emerald-400 whitespace-pre-wrap leading-relaxed" : "p-4 bg-[#0a0a0d] flex-1 overflow-y-auto font-mono text-sm text-emerald-500/40 whitespace-pre-wrap leading-relaxed";
    deadOut.textContent = chkDead.length ? chkDead.join('\n') : "Waiting...";
    deadOut.className = chkDead.length ? "p-4 bg-[#0a0a0d] flex-1 overflow-y-auto font-mono text-sm text-rose-400 whitespace-pre-wrap leading-relaxed" : "p-4 bg-[#0a0a0d] flex-1 overflow-y-auto font-mono text-sm text-rose-500/40 whitespace-pre-wrap leading-relaxed";
}
function clearChecker() {
    if (isChecking) return;
    document.getElementById('chk-input').value = '';
    chkLive = []; chkDead = []; chkErr = [];
    document.getElementById('chk-tot').textContent = '0';
    updateCheckerUI();
    document.getElementById('chk-progress-wrap').classList.add('hidden');
    document.getElementById('chk-fill').style.width = '0%';
}
function copyChecker(type) { copyToClipboard(type === 'live' ? chkLive.join('\n') : chkDead.join('\n'), document.getElementById(`chk-btn-${type}`), 'Copy'); }
