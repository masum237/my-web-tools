// Initialize Icons
lucide.createIcons();

// --- SUBTLE MOUSE SPOTLIGHT & CARD GLOW ---
const globalSpotlight = document.getElementById('mouse-spotlight');
let mouseX = -1000, mouseY = -1000;

document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;

    if (globalSpotlight) {
        globalSpotlight.style.background = `radial-gradient(420px circle at ${e.clientX}px ${e.clientY}px, rgba(16, 185, 129, 0.02), transparent 55%)`;
    }

    document.querySelectorAll('.spotlight-card').forEach(card => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty('--mouse-x', `${x}px`);
        card.style.setProperty('--mouse-y', `${y}px`);
    });
});

// --- VISIBLE AUTOMATION DATA-NETWORK CANVAS ANIMATION ---
const canvas = document.getElementById('network-canvas');
const ctx = canvas ? canvas.getContext('2d') : null;
let particles = [];

function resizeCanvas() {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    initParticles();
}

function initParticles() {
    particles = [];
    const count = Math.min(Math.floor((canvas.width * canvas.height) / 18000), 65);
    for (let i = 0; i < count; i++) {
        particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            vx: (Math.random() - 0.5) * 0.5,
            vy: (Math.random() - 0.5) * 0.5,
            radius: Math.random() * 1.6 + 1.1
        });
    }
}

function animateNetwork() {
    if (!ctx || !canvas) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(52, 211, 153, 0.5)';
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
            const p2 = particles[j];
            const dx = p.x - p2.x;
            const dy = p.y - p2.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < 150) {
                ctx.beginPath();
                ctx.moveTo(p.x, p.y);
                ctx.lineTo(p2.x, p2.y);
                ctx.strokeStyle = `rgba(52, 211, 153, ${0.2 * (1 - dist / 150)})`;
                ctx.lineWidth = 1;
                ctx.stroke();
            }
        }

        const mdx = p.x - mouseX;
        const mdy = p.y - mouseY;
        const mDist = Math.sqrt(mdx * mdx + mdy * mdy);
        if (mDist < 190) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(mouseX, mouseY);
            ctx.strokeStyle = `rgba(56, 189, 248, ${0.4 * (1 - mDist / 190)})`;
            ctx.lineWidth = 1.2;
            ctx.stroke();
        }
    }
    requestAnimationFrame(animateNetwork);
}

window.addEventListener('resize', resizeCanvas);
window.addEventListener('load', () => {
    resizeCanvas();
    animateNetwork();
});
resizeCanvas();
animateNetwork();

// --- SIDEBAR TOGGLE & ACTIVE LINK ---
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebar-overlay');
    if (sidebar) sidebar.classList.toggle('-translate-x-full');
    if (overlay) overlay.classList.toggle('hidden');
}

(function highlightActiveNav() {
    const currentPage = document.body.dataset.page || 'home';
    const activeClasses = ['font-semibold', 'text-emerald-300', 'bg-emerald-500/10', 'border-emerald-500/30', 'border-l-4', 'border-l-emerald-400', 'shadow-[0_0_15px_rgba(16,185,129,0.08)]'];
    const inactiveClasses = ['font-medium', 'text-zinc-300', 'bg-[#121216]', 'hover:bg-[#18181e]', 'hover:text-white', 'border-[#1f1f26]', 'hover:border-[#2c2c35]'];

    document.querySelectorAll('.nav-btn').forEach(btn => {
        const isCurrent = btn.dataset.nav === currentPage;
        btn.classList.remove(...activeClasses, ...inactiveClasses);
        btn.classList.add(...(isCurrent ? activeClasses : inactiveClasses));
    });
})();

// --- COMMON UTILS ---
function copyToClipboard(text, btnEl, originalText = 'Copy') {
    if (!text) return;
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);

    btnEl.innerHTML = `<i data-lucide="check" class="w-3 h-3 inline"></i> Copied`;
    lucide.createIcons();
    setTimeout(() => {
        btnEl.innerHTML = originalText;
        lucide.createIcons();
    }, 1500);
}
