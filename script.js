// Progressive enhancement only: every page can be read without this file.

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const text = document.documentElement.lang === 'sv' ? {
    pause: 'Pausa videon', play: 'Spela videon', enlarged: 'Förstorad bild',
    sending: 'Skickar…', sent: 'Skickat', thanks: 'Tack för ditt meddelande! Jag hör av mig snart.',
    error: 'Fel: ', failed: 'Det gick inte att skicka. Försök igen.',
    offline: 'Ingen kontakt med nätet. Kontrollera anslutningen och försök igen.',
} : {
    pause: 'Pause video', play: 'Play video', enlarged: 'Enlarged image',
    sending: 'Sending…', sent: 'Message sent', thanks: "Message sent successfully! I'll get back to you soon.",
    error: 'Error: ', failed: 'Failed to send message. Please try again.',
    offline: 'Network error. Please check your connection and try again.',
};

/* ------------------------------------------------------------
   Changing language keeps the place on the page.
   ------------------------------------------------------------ */
document.querySelector('.lang')?.addEventListener('click', e => { e.currentTarget.hash = location.hash; });

/* ------------------------------------------------------------
   Old links to parts of the home page that now have their own page.
   ------------------------------------------------------------ */
(function oldLinks() {
    const id = location.hash.slice(1);
    if (!id || !document.querySelector('.hero') || document.getElementById(id)) return;
    const projects = ['carbonshift', 'fixathon', 'where-does-your-app-live', 'advanced-devops',
        'sky-radar', 'sales-package-engine', 'developer-portal', 'are-you-dead',
        'self-service-platform', 'doom-meme-edition'];
    if (id === 'now') location.replace('#work');
    else if (id === 'about') location.replace('about.html');
    else if (id === 'photos') location.replace('about.html#evidence');
    else if (id === 'journey' || id === 'evidence') location.replace('about.html#' + id);
    else if (projects.includes(id)) location.replace('projects.html#' + id);
})();

/* ------------------------------------------------------------
   Videos: <div class="media"><video controls ...></div>
   They play only while visible, never on their own with reduced
   motion, and get a pause button instead of the browser's controls.
   ------------------------------------------------------------ */
function setUpVideo(video) {
    const button = document.createElement('button');
    let wanted = !reducedMotion.matches;
    let visible = false;

    function update() {
        button.textContent = wanted ? text.pause : text.play;
        if (wanted && visible) {
            video.play().catch(error => {
                // AbortError only means that pause() came first.
                if (error.name === 'AbortError') return;
                wanted = false;
                button.textContent = text.play;
            });
        } else {
            video.pause();
        }
    }

    button.type = 'button';
    button.addEventListener('click', () => { wanted = !wanted; update(); });
    reducedMotion.addEventListener('change', () => { wanted = !reducedMotion.matches; update(); });
    video.controls = false;
    video.after(button);
    new IntersectionObserver(entries => {
        visible = entries[entries.length - 1].isIntersecting;
        update();
    }, { threshold: 0.2 }).observe(video);
    update();
}
document.querySelectorAll('.media video').forEach(setUpVideo);

/* ------------------------------------------------------------
   About page: which week of the two-year program it is.
   ------------------------------------------------------------ */
(function programWeek() {
    const el = document.getElementById('program-week');
    if (!el) return;
    const weeks = (Date.now() - new Date('2025-09-01')) / (1000 * 60 * 60 * 24 * 7);
    el.textContent = Math.min(104, Math.max(1, Math.ceil(weeks)));
})();

/* ------------------------------------------------------------
   Toast.
   ------------------------------------------------------------ */
let toastTimer;
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    const msg = document.getElementById('toast-message');
    if (!toast || !msg) return;
    const mark = toast.querySelector('.t-mark');
    toast.classList.toggle('toast--error', type === 'error');
    if (mark) mark.textContent = type === 'error' ? '✗' : '✓';
    msg.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 4000);
}

/* ------------------------------------------------------------
   Email address: kept out of the HTML so simple scrapers cannot
   harvest it, and put together here for human visitors.
   Markup: <a class="js-mail" data-u="name" data-d="domain">…</a>
   ------------------------------------------------------------ */
(function revealEmail() {
    document.querySelectorAll('.js-mail').forEach(el => {
        const address = el.dataset.u + '@' + el.dataset.d;
        el.textContent = address;
        if (el.tagName === 'A') el.href = 'mailto:' + address;
    });
})();

/* ------------------------------------------------------------
   Projects page: filters. Without JS the bar stays hidden.
   ------------------------------------------------------------ */
(function workloadFilters() {
    const bar = document.querySelector('.workload-filters');
    if (!bar) return;
    const cards = [...document.querySelectorAll('[data-tags]')];
    const has = (card, tag) => (card.dataset.tags || '').split(' ').includes(tag);

    bar.querySelectorAll('[data-filter]').forEach(btn => {
        const f = btn.dataset.filter;
        if (f !== 'all') btn.textContent += ' ' + cards.filter(c => has(c, f)).length;
    });
    bar.hidden = false;

    bar.addEventListener('click', e => {
        const btn = e.target.closest('[data-filter]');
        if (!btn) return;
        const f = btn.dataset.filter;
        bar.querySelectorAll('[data-filter]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
        cards.forEach(c => { c.hidden = f !== 'all' && !has(c, f); });
    });
})();

/* ------------------------------------------------------------
   Contact form → Formspree.
   ------------------------------------------------------------ */
(function contactForm() {
    const form = document.getElementById('contactForm');
    if (!form) return;
    const formspreeURL = 'https://formspree.io/f/xvzqqbqd';

    form.addEventListener('submit', async function (e) {
        e.preventDefault();

        const submitButton = form.querySelector('button[type="submit"]');
        const formInputs = form.querySelectorAll('input, textarea');
        const originalLabel = submitButton.textContent;

        // Read the fields before disabling them: disabled fields are left out of FormData.
        const payload = new FormData(form);
        submitButton.disabled = true;
        formInputs.forEach(input => { input.disabled = true; });
        submitButton.textContent = text.sending;

        function restore() {
            submitButton.textContent = originalLabel;
            submitButton.disabled = false;
            formInputs.forEach(input => { input.disabled = false; });
        }

        try {
            const response = await fetch(formspreeURL, {
                method: 'POST',
                body: payload,
                headers: { 'Accept': 'application/json' },
            });

            if (response.ok) {
                submitButton.textContent = text.sent;
                showToast(text.thanks, 'success');
                form.reset();
                setTimeout(restore, 3000);
            } else {
                const data = await response.json();
                if (data.errors) {
                    showToast(text.error + data.errors.map(error => error.message).join(', '), 'error');
                } else {
                    showToast(text.failed, 'error');
                }
                restore();
            }
        } catch (error) {
            showToast(text.offline, 'error');
            console.error('Form submission error:', error);
            restore();
        }
    });
})();

/* ------------------------------------------------------------
   Lightbox (case-study pages). Markup:
   <button class="zoomable" data-full="path.png">…<img></button>
   plus one <div class="lightbox"> per page.
   ------------------------------------------------------------ */
(function lightbox() {
    const box = document.querySelector('.lightbox');
    if (!box) return;
    const img = box.querySelector('img');
    let lastTrigger = null;

    function open(src, alt, trigger) {
        img.src = src;
        img.alt = alt || text.enlarged;
        box.classList.add('open');
        lastTrigger = trigger;
        const closeBtn = box.querySelector('.lightbox-close');
        if (closeBtn) closeBtn.focus();
    }

    function close() {
        box.classList.remove('open');
        img.src = '';
        if (lastTrigger) lastTrigger.focus();
    }

    document.querySelectorAll('.zoomable').forEach(btn => {
        btn.addEventListener('click', () => {
            const inner = btn.querySelector('img');
            open(btn.dataset.full || (inner && inner.src), inner && inner.alt, btn);
        });
    });

    box.addEventListener('click', e => {
        if (e.target === box || e.target.classList.contains('lightbox-close')) close();
    });

    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && box.classList.contains('open')) close();
    });
})();
