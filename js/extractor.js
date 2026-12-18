let extractedUIDs = [];
function extractUIDs() {
    const input = document.getElementById('ext-input').value;
    const matches = [...input.matchAll(/(?:^|[;|,\s])c_user\s*=\s*["']?(\d+)/g)];
    extractedUIDs = [...new Set(matches.map(m => m[1]))];
    const out = document.getElementById('ext-output');
    const cnt = document.getElementById('ext-count');
    const sts = document.getElementById('ext-status');
    cnt.textContent = extractedUIDs.length;
    if (extractedUIDs.length > 0) {
        out.textContent = extractedUIDs.join('\n');
        out.classList.replace('text-zinc-600', 'text-zinc-300');
        sts.textContent = 'Success';
        sts.className = 'px-3 py-1 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-full text-xs font-semibold';
    } else {
        out.textContent = 'No valid UID found.';
        out.classList.replace('text-zinc-300', 'text-zinc-600');
        sts.textContent = 'No Matches';
    }
}
function clearExtractor() {
    document.getElementById('ext-input').value = '';
    extractedUIDs = [];
    document.getElementById('ext-count').textContent = '0';
    const out = document.getElementById('ext-output');
    out.textContent = 'UIDs will appear here...';
    out.classList.replace('text-zinc-300', 'text-zinc-600');
    const sts = document.getElementById('ext-status');
    sts.textContent = 'Ready';
    sts.className = 'px-3 py-1 bg-white/[0.04] text-zinc-400 border border-white/[0.08] rounded-full text-xs font-semibold';
}
function copyExtractor() {
    copyToClipboard(extractedUIDs.join('\n'), document.getElementById('ext-copy'), '<i data-lucide="copy" class="w-3 h-3 inline"></i> Copy All');
}
