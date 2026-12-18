const filterKeys = ["captcha", "password", "locked", "other"];
let filterGroups = Object.fromEntries(filterKeys.map(k => [k, []]));
function runFilter() {
    const raw = document.getElementById("filter-input").value;
    const status = document.getElementById("filter-status");
    if (!raw.trim()) { status.innerHTML = "<span class='text-red-400'>Paste records to filter.</span>"; return; }
    filterGroups = Object.fromEntries(filterKeys.map(k => [k, []]));
    const records = []; let rec = null;
    const startRegex = /^\s*(?:\|\s*)?(\+?\d{8,18})(?:-(\d+))?(?=\s|[|,:;->]|$)/;
    const tests = { 
        password: /submit(?:ted)?\s*password|submite\s*password|submit\s*your\s*password|password\s*(?:required|confirmation)|enter\s+(?:your\s+)?password/i, 
        captcha: /captcha\s*(?:found|required)?|confirm\s+you(?:'|’)re\s+not\s+a\s+robot|security\s+check.{0,50}captcha/i, 
        locked: /account\s*(?:is\s*)?(?:locked|lock)|locked\s+account|account\s+disabled|temporarily\s+blocked/i 
    };
    for (const line of raw.split(/\r?\n/)) {
        const m = line.match(startRegex);
        if (m) { if (rec) records.push(rec); rec = { id: m[2] ? `${m[1]}|${m[2]}` : m[1], text: line }; }
        else if (rec) rec.text += "\n" + line;
    }
    if (rec) records.push(rec);
    if (!records.length) {
        for (const block of raw.split(/\n\s*\n/)) {
            const m = block.match(/(?:^|[\s|,;])(\+?\d{8,18})(?:-(\d+))?(?=[\s|,;:->]|$)/);
            if (m) records.push({ id: m[2] ? `${m[1]}|${m[2]}` : m[1], text: block });
        }
    }
    const seen = Object.fromEntries(filterKeys.map(k => [k, new Set()]));
    for (const r of records) {
        let k = "other";
        for (const t of ["password", "captcha", "locked"]) { if (tests[t].test(r.text)) { k = t; break; } }
        if (!seen[k].has(r.id)) { seen[k].add(r.id); filterGroups[k].push(r.id); }
    }
    for (const k of filterKeys) {
        const arr = filterGroups[k];
        document.getElementById(`cnt-${k}`).textContent = arr.length;
        const out = document.getElementById(`out-${k}`);
        out.textContent = arr.length ? arr.join("\n") : "No matches";
        out.className = arr.length ? "p-4 bg-[#0a0a0d] flex-1 overflow-y-auto font-mono text-sm text-zinc-300 whitespace-pre-wrap leading-relaxed" : "p-4 bg-[#0a0a0d] flex-1 overflow-y-auto font-mono text-sm text-zinc-600 whitespace-pre-wrap leading-relaxed";
        document.getElementById(`btn-${k}`).disabled = !arr.length;
        if (arr.length) document.getElementById(`btn-${k}`).classList.replace('text-zinc-500', 'text-emerald-400');
    }
    status.innerHTML = `<span class="text-emerald-400">Processed ${records.length} identifiers successfully.</span>`;
}
function clearFilter() {
    document.getElementById("filter-input").value = "";
    document.getElementById("filter-status").innerHTML = "";
    filterGroups = Object.fromEntries(filterKeys.map(k => [k, []]));
    for (const k of filterKeys) {
        document.getElementById(`cnt-${k}`).textContent = "0";
        document.getElementById(`out-${k}`).textContent = "No results";
        document.getElementById(`out-${k}`).className = "p-4 bg-[#0a0a0d] flex-1 overflow-y-auto font-mono text-sm text-zinc-600 whitespace-pre-wrap leading-relaxed";
        const btn = document.getElementById(`btn-${k}`);
        btn.disabled = true;
        btn.classList.replace('text-emerald-400', 'text-zinc-500');
    }
}
function copyFilter(type) { copyToClipboard(filterGroups[type].join('\n'), document.getElementById(`btn-${type}`), 'Copy'); }
