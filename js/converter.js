let uploadedFilesContent = [];
const preferredOrder = ['datr', 'wd', 'sb', 'c_user', 'xs', 'fr', 'presence', 'ps_l', 'ps_n'];
function switchConvTab(tab) {
    document.querySelectorAll('#view-converter .tab-content').forEach(c => c.classList.remove('active'));
    document.getElementById('conv-tab-' + tab).classList.add('active');
    document.getElementById('tab-btn-text').className = tab === 'text' 
        ? 'px-3.5 py-1.5 rounded-md text-xs font-semibold bg-[#1c1c21] text-white transition-all flex items-center gap-1.5'
        : 'px-3.5 py-1.5 rounded-md text-xs font-semibold text-zinc-500 hover:text-zinc-300 transition-all flex items-center gap-1.5';
    document.getElementById('tab-btn-file').className = tab === 'file' 
        ? 'px-3.5 py-1.5 rounded-md text-xs font-semibold bg-[#1c1c21] text-white transition-all flex items-center gap-1.5'
        : 'px-3.5 py-1.5 rounded-md text-xs font-semibold text-zinc-500 hover:text-zinc-300 transition-all flex items-center gap-1.5';
}
const dropZone = document.getElementById('dropZone');
const fileInput = document.getElementById('fileInput');
['dragenter', 'dragover'].forEach(evt => dropZone.addEventListener(evt, e => { e.preventDefault(); dropZone.classList.add('border-emerald-500/50', 'bg-white/[0.04]'); }));
['dragleave', 'drop'].forEach(evt => dropZone.addEventListener(evt, e => { e.preventDefault(); dropZone.classList.remove('border-emerald-500/50', 'bg-white/[0.04]'); }));
dropZone.addEventListener('drop', e => handleFiles(e.dataTransfer.files));
dropZone.addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', () => handleFiles(fileInput.files));
function handleFiles(files) {
    uploadedFilesContent = [];
    const names = [];
    Array.from(files).forEach(file => {
        names.push(file.name);
        const reader = new FileReader();
        reader.onload = e => uploadedFilesContent.push(e.target.result);
        reader.readAsText(file);
    });
    document.getElementById('fileName').textContent = names.length ? names.join(', ') : '';
}
function extractCookieArrays(text) {
    const results = [];
    if (!text || !text.trim()) return results;
    let cleaned = text.replace(/^\s*\|+\s*/gm, '').replace(/\s*\|+\s*$/gm, '').replace(/^\s*-{3,}\s*$/gm, '').replace(/\|\s*\|/g, '').replace(/""/g, '"').replace(/^["']+|["']+$/gm, '').trim();
    try {
        const data = JSON.parse(cleaned);
        if (Array.isArray(data)) { results.push(data); return results; }
        if (data && typeof data === 'object') {
            if (data.name && data.value !== undefined) { results.push([data]); return results; }
            if (Array.isArray(data.cookies)) { results.push(data.cookies); return results; }
        }
    } catch (e) {}
    let i = 0;
    while (i < cleaned.length) {
        if (cleaned[i] === '[') {
            let depth = 0; let start = i; let inString = false; let escape = false;
            for (let j = i; j < cleaned.length; j++) {
                const ch = cleaned[j];
                if (escape) { escape = false; continue; }
                if (ch === '\\' && inString) { escape = true; continue; }
                if (ch === '"') { inString = !inString; continue; }
                if (inString) continue;
                if (ch === '[') depth++;
                else if (ch === ']') {
                    depth--;
                    if (depth === 0) {
                        const candidate = cleaned.slice(start, j + 1);
                        try { const arr = JSON.parse(candidate); if (Array.isArray(arr) && arr.length > 0) results.push(arr); } catch (_) {}
                        i = j; break;
                    }
                }
            }
        }
        i++;
    }
    return results;
}
function convertCookies() {
    let allTexts = [];
    const textVal = document.getElementById('conv-input').value.trim();
    if (textVal) allTexts.push(textVal);
    if (uploadedFilesContent.length) allTexts = allTexts.concat(uploadedFilesContent);
    const status = document.getElementById('conv-status');
    if (allTexts.length === 0) { status.innerHTML = '<span class="text-red-400">No JSON provided</span>'; return; }
    try {
        let allResults = [];
        allTexts.forEach(text => {
            extractCookieArrays(text).forEach(cookies => {
                let list = cookies.filter(c => c && c.name && c.value !== undefined);
                list.sort((a, b) => {
                    const ia = preferredOrder.indexOf(a.name); const ib = preferredOrder.indexOf(b.name);
                    if (ia === -1 && ib === -1) return 0;
                    if (ia === -1) return 1;
                    if (ib === -1) return -1;
                    return ia - ib;
                });
                let result = list.map(c => `${c.name}=${c.value}`).join(';');
                if (result) allResults.push(result + ';');
            });
        });
        if (allResults.length === 0) throw new Error('No valid cookies found');
        document.getElementById('conv-output').textContent = allResults.join('\r\n\r\n');
        document.getElementById('conv-output').classList.replace('text-zinc-600', 'text-emerald-400');
        window._convCopyText = allResults.join('\r\n');
        document.getElementById('conv-count').textContent = allResults.length;
        document.getElementById('conv-count').classList.remove('hidden');
        document.getElementById('conv-copy').classList.remove('hidden');
        status.innerHTML = `<span class="text-emerald-400">Successfully converted ${allResults.length} cookie(s).</span>`;
    } catch (err) { status.innerHTML = `<span class="text-red-400">Error: ${err.message}</span>`; }
}
function clearConverter() {
    document.getElementById('conv-input').value = '';
    uploadedFilesContent = [];
    document.getElementById('fileName').textContent = '';
    document.getElementById('conv-output').textContent = 'Result will appear here...';
    document.getElementById('conv-output').classList.replace('text-emerald-400', 'text-zinc-600');
    document.getElementById('conv-status').innerHTML = '';
    document.getElementById('conv-count').classList.add('hidden');
    document.getElementById('conv-copy').classList.add('hidden');
}
function copyConverter() { copyToClipboard(window._convCopyText, document.getElementById('conv-copy'), '<i data-lucide="copy" class="w-3 h-3 inline"></i> Copy All'); }
