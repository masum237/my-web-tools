let filteredResults = [];
function processData() {
    const raw = document.getElementById('input-area').value;
    const out = document.getElementById('output-area');
    const cnt = document.getElementById('result-count');
    const badge = document.getElementById('status-badge');
    const results = [];
    const re1 = /(\d{13,19})\|(\d{1,2})\/(\d{2,4})\|(\d{3,4})/g;
    let m;
    while ((m = re1.exec(raw)) !== null) results.push(m[1] + '|' + m[2] + '|' + m[3] + '|' + m[4]);
    const re2 = /(\d{13,19})\|(\d{1,2})\|(\d{2,4})\|(\d{3,4})/g;
    while ((m = re2.exec(raw)) !== null) results.push(m[1] + '|' + m[2] + '|' + m[3] + '|' + m[4]);
    filteredResults = [...new Set(results)];
    cnt.textContent = filteredResults.length;
    if (filteredResults.length > 0) {
        out.textContent = filteredResults.join('\n');
        out.classList.remove('text-zinc-600');
        out.classList.add('text-emerald-400');
        badge.textContent = 'Completed';
        badge.className = 'px-3.5 py-1 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-full text-xs font-semibold';
    } else {
        out.textContent = 'No matching records found.';
        out.classList.remove('text-emerald-400');
        out.classList.add('text-zinc-600');
        badge.textContent = 'Empty';
        badge.className = 'px-3.5 py-1 bg-[#16161a] text-zinc-300 border border-[#242429] rounded-full text-xs font-semibold';
    }
}
function clearAll() {
    document.getElementById('input-area').value = '';
    filteredResults = [];
    document.getElementById('result-count').textContent = '0';
    const out = document.getElementById('output-area');
    out.textContent = 'Filtered output will appear here...';
    out.classList.remove('text-emerald-400');
    out.classList.add('text-zinc-600');
    const badge = document.getElementById('status-badge');
    badge.textContent = 'Ready';
    badge.className = 'px-3.5 py-1 bg-[#16161a] text-zinc-300 border border-[#242429] rounded-full text-xs font-semibold';
}
function copyResult() {
    if (!filteredResults.length) return;
    copyToClipboard(filteredResults.join('\n'), document.getElementById('copy-btn'), '<i data-lucide="copy" class="w-3.5 h-3.5"></i> Copy All');
}
const inputArea = document.getElementById('input-area');
if (inputArea) inputArea.addEventListener('paste', () => setTimeout(processData, 50));
