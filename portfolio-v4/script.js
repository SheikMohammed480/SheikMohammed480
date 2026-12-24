// Mobile menu
const menu = document.getElementById('menu');
const nav = document.getElementById('nav');
function setMenu(open) {
    nav.classList.toggle('open', open);
    menu.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));

document.getElementById('year').textContent = new Date().getFullYear();

// Fade sections in as they appear (content stays visible if the browser lacks IntersectionObserver)
if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    }), { threshold: 0.08 });
    document.querySelectorAll('.reveal').forEach(el => {
        el.style.transitionDelay = ([...el.parentElement.children].indexOf(el) % 5) * 90 + 'ms';   // stagger siblings
        el.addEventListener('transitionend', () => { el.style.transitionDelay = ''; }, { once: true });
        el.classList.add('wait'); io.observe(el);
    });
}

// Dark / light theme, remembered between visits
const themeBtn = document.getElementById('theme');
const root = document.documentElement;
function labelTheme() {
    themeBtn.setAttribute('aria-label', 'Switch to ' + (root.dataset.theme === 'light' ? 'dark' : 'light') + ' theme');
}
themeBtn.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    try { localStorage.setItem('theme', root.dataset.theme); } catch (e) { /* private mode */ }
    labelTheme();
});
labelTheme();

const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Stats count up once when they come into view
if (!still && 'IntersectionObserver' in window) {
    const counter = new IntersectionObserver(entries => entries.forEach(en => {
        if (!en.isIntersecting) return;
        counter.unobserve(en.target);
        const el = en.target, final = el.dataset.count;
        const [, prefix, num, suffix] = final.match(/^([^0-9]*)([0-9.]+)(.*)$/);
        const target = parseFloat(num);
        const decimals = final.includes('.') ? 1 : 0, start = performance.now();
        (function step(now) {
            const p = Math.min(Math.max((now - start) / 1400, 0), 1);
            el.textContent = p < 1 ? prefix + (target * (1 - Math.pow(1 - p, 3))).toFixed(decimals) + suffix : final;
            if (p < 1) requestAnimationFrame(step);
        })(start);
    }));
    document.querySelectorAll('[data-count]').forEach(el => counter.observe(el));
}

// Reading progress line under the top bar
const bar = document.querySelector('.topbar');
addEventListener('scroll', () => {
    const max = root.scrollHeight - innerHeight;
    bar.style.setProperty('--read', max > 0 ? Math.min(scrollY / max, 1) : 0);
}, { passive: true });

// Photo area follows the mouse a little (desktop only)
const hero = document.querySelector('.hero');
if (!still && window.matchMedia('(hover: hover)').matches) {
    hero.addEventListener('mousemove', e => {
        const b = hero.getBoundingClientRect();
        hero.style.setProperty('--mx', ((e.clientX - b.left) / b.width - .5).toFixed(3));
        hero.style.setProperty('--my', ((e.clientY - b.top) / b.height - .5).toFixed(3));
    });
    hero.addEventListener('mouseleave', () => { hero.style.setProperty('--mx', 0); hero.style.setProperty('--my', 0); });
}

// Contact form: posts to a Google Apps Script web app that appends a row to a Google Sheet
// (Timestamp, Name, Email, Subject, Message). The web app URL lives in the form's data-endpoint attribute.
// Setup: see contact-form/apps-script.gs in the repository.
const contactForm = document.getElementById('contactForm');
const formSuccess = document.getElementById('formSuccess');

function showFormStatus(ok, html) {
    formSuccess.style.display = 'block';
    formSuccess.classList.toggle('error', !ok);
    formSuccess.innerHTML = html;
}

if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const endpoint = (contactForm.dataset.endpoint || '').trim();
        const submitBtn = contactForm.querySelector('button[type="submit"]');
        const name = contactForm.elements['name'].value.trim();
        const fallback = '<i class="fas fa-triangle-exclamation"></i> Could not send the message. Please email me directly at <a href="mailto:sheikmohammed480@gmail.com">sheikmohammed480@gmail.com</a>.';

        if (!/^https:\/\/script\.google\.com\/macros\/s\/.+\/exec$/.test(endpoint)) {
            showFormStatus(false, fallback);          // endpoint not configured yet
            return;
        }
        const data = new FormData(contactForm);       // name, email, subject, message, website (honeypot)
        submitBtn.disabled = true;
        showFormStatus(true, '<i class="fas fa-spinner fa-spin"></i> Sending...');
        try {
            const res = await fetch(endpoint, { method: 'POST', body: data });
            const out = await res.json();
            if (!res.ok || out.result !== 'success') throw new Error(out.error || 'Request failed');
            showFormStatus(true, '<i class="fas fa-check-circle"></i> Thank you, ' + name.replace(/</g, '&lt;') + '! Your message has been sent. I will get back to you soon.');
            contactForm.reset();
        } catch (err) {
            showFormStatus(false, fallback);
        } finally {
            submitBtn.disabled = false;
            setTimeout(() => { formSuccess.style.display = 'none'; }, 9000);
        }
    });
}

// Earlier skills / projects are hidden until the visitor asks for them
document.querySelectorAll('.toggle-hidden').forEach(btn => {
    const target = document.getElementById(btn.dataset.target);
    if (!target) return;
    btn.addEventListener('click', () => {
        const show = target.hasAttribute('hidden');
        target.toggleAttribute('hidden', !show);
        btn.setAttribute('aria-expanded', String(show));
        btn.querySelector('span').textContent = show ? btn.dataset.hide : btn.dataset.show;
    });
});

// Typing effect in the hero: types a phrase, pauses, deletes it, then moves to the next
(function () {
    const el = document.getElementById('typed');
    if (!el) return;
    const phrases = [
        'computer vision apps',
        'RAG document intelligence',
        'autonomous AI agents',
        'ML models that ship to production'
    ];
    // Respect "reduce motion": show one static phrase instead of animating
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        el.textContent = phrases[0];
        return;
    }
    let p = 0, i = 0, deleting = false;
    function tick() {
        const full = phrases[p];
        i += deleting ? -1 : 1;
        el.textContent = full.slice(0, i);
        let delay = deleting ? 35 : 70;
        if (!deleting && i === full.length) { deleting = true; delay = 1600; }
        else if (deleting && i === 0) { deleting = false; p = (p + 1) % phrases.length; delay = 400; }
        setTimeout(tick, delay);
    }
    tick();
})();
