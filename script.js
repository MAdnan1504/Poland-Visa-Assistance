/* ---------- Helpers ---------- */
const $ = sel => document.querySelector(sel);
const $$ = sel => Array.from(document.querySelectorAll(sel));

/* ---------- Set year ---------- */
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ---------- Intersection observer for fade-in ---------- */
const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) entry.target.classList.add('in-view');
    });
}, { threshold: 0.12 });
$$('[data-animate]').forEach(el => observer.observe(el));

/* ---------- Menu toggle (mobile) ---------- */
const menuToggle = $('#menu-toggle');
const mainNav = document.querySelector('.main-nav');
menuToggle?.addEventListener('click', () => {
    const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!expanded));
    mainNav.classList.toggle('active');
});

/* ---------- Smooth header effect ---------- */
window.addEventListener('scroll', () => {
    const header = document.querySelector('.site-header');
    if (!header) return;
    if (window.scrollY > 40) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
});

/* ---------- Modal (signin/register) ---------- */
const modal = $('#modal');
const signinBtn = $('#signin-btn');
const modalClose = document.querySelector('.modal-close');
const tabs = $$('.tab');
const authPanels = $$('.auth-panel');

function openModal() {
    if (!modal) return;
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
}
function closeModal() {
    if (!modal) return;
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
}
signinBtn?.addEventListener('click', openModal);
modalClose?.addEventListener('click', closeModal);
modal?.addEventListener('click', e => { if (e.target === modal) closeModal(); });

// tabs behavior
tabs.forEach(t => t.addEventListener('click', () => {
    tabs.forEach(x => x.classList.remove('active'));
    t.classList.add('active');
    const panel = t.dataset.tab;
    authPanels.forEach(p => p.classList.add('hidden'));
    document.getElementById(panel)?.classList.remove('hidden');
}));

/* ---------- Simple sign/register (demo - localStorage) ---------- */
const registerForm = $('#register-form');
const signinForm = $('#signin-form');
registerForm?.addEventListener('submit', e => {
    e.preventDefault();
    const name = $('#r-name')?.value.trim();
    const email = $('#r-email')?.value.trim();
    const pw = $('#r-password')?.value;
    if (!name || !email || !pw) { $('#r-msg').textContent = 'Please fill all fields'; return; }
    const users = JSON.parse(localStorage.getItem('pva_users') || '[]');
    if (users.find(u => u.email === email)) { $('#r-msg').textContent = 'Email already registered'; return; }
    users.push({ name, email, pw });
    localStorage.setItem('pva_users', JSON.stringify(users));
    $('#r-msg').textContent = 'Account created. You can sign in now.';
    registerForm.reset();
});
signinForm?.addEventListener('submit', e => {
    e.preventDefault();
    const email = $('#si-email')?.value.trim();
    const pw = $('#si-password')?.value;
    const users = JSON.parse(localStorage.getItem('pva_users') || '[]');
    const user = users.find(u => u.email === email && u.pw === pw);
    if (!user) { $('#si-msg').textContent = 'Invalid credentials'; return; }
    $('#si-msg').textContent = 'Signed in as ' + user.name;
    setTimeout(closeModal, 700);
});

/* ---------- EmailJS configuration (REPLACE these with your real values) ---------- */
const EMAILJS_PUBLIC_KEY = 'ybuNSPkQHUL0OahMy';
const EMAILJS_SERVICE_ID = 'service_87yyikh';
const EMAILJS_TEMPLATE_ID_BOOKING = 'REPLACE_WITH_YOUR_BOOKING_TEMPLATE_ID';
const EMAILJS_TEMPLATE_ID_CONTACT = 'REPLACE_WITH_YOUR_CONTACT_TEMPLATE_ID';

/* Initialize EmailJS - ensure the SDK script is loaded first */
if (window.emailjs && EMAILJS_PUBLIC_KEY && EMAILJS_PUBLIC_KEY.indexOf('REPLACE') === -1) {
    try { emailjs.init(EMAILJS_PUBLIC_KEY); console.log('EmailJS initialized'); }
    catch (e) { console.warn('EmailJS init failed', e); }
} else {
    console.warn('Thank You! - please conact on whatsapp to CONFIRM your appointment.');
}

/* ---------- Booking form (sendForm) ---------- */
const bookingForm = document.getElementById('booking-form');
const bookingMsg = document.getElementById('booking-msg');

bookingForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    bookingMsg.style.color = 'var(--muted)';
    bookingMsg.textContent = 'Sending...';

    const name = $('#bname')?.value.trim();
    const email = $('#bemail')?.value.trim();
    const phone = $('#bphone')?.value.trim();
    const type = $('#btype')?.value;

    if (!name || !email || !phone || !type) {
        bookingMsg.style.color = 'crimson';
        bookingMsg.textContent = 'Please fill required fields.';
        return;
    }

    if (!window.emailjs || EMAILJS_TEMPLATE_ID_BOOKING.indexOf('REPLACE') !== -1) {
        bookingMsg.style.color = 'orange';
        bookingMsg.textContent = 'Thank You! - please conact on whatsapp to CONFIRM your appointment.';
        bookingForm.reset();
        return;
    }

    emailjs.sendForm(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID_BOOKING, bookingForm)
        .then(() => {
            bookingMsg.style.color = 'green';
            bookingMsg.textContent = 'Request sent — we will contact you shortly.';
            bookingForm.reset();
        }, (err) => {
            console.error('EmailJS booking error:', err);
            bookingMsg.style.color = 'crimson';
            bookingMsg.textContent = 'Failed to send. Try again later.';
        });
});

/* ---------- Contact form ---------- */
const contactForm = document.getElementById('contact-form');
const contactMsg = document.getElementById('contact-msg');

contactForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    contactMsg.style.color = 'var(--muted)';
    contactMsg.textContent = 'Sending...';

    if (!window.emailjs || EMAILJS_TEMPLATE_ID_CONTACT.indexOf('REPLACE') !== -1) {
        contactMsg.style.color = 'orange';
        contactMsg.textContent = 'Thank You! - please conact on whatsapp to CONFIRM your appointment..';
        contactForm.reset();
        return;
    }

    emailjs.sendForm(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID_CONTACT, contactForm)
        .then(() => {
            contactMsg.style.color = 'green';
            contactMsg.textContent = 'Message sent — we will reply soon.';
            contactForm.reset();
        }, (err) => {
            console.error('EmailJS contact error:', err);
            contactMsg.style.color = 'crimson';
            contactMsg.textContent = 'Failed to send. Try again later.';
        });
});

/* ---------- Floating buttons ---------- */
$('#call-now')?.addEventListener('click', () => { window.location.href = 'tel:+923483484642'; });
document.querySelectorAll('.floating-cta a')?.forEach(a => {
    a.addEventListener('click', () => { /* no-op: default behaviour */ });
});

/* ---------- Track demo ---------- */
$('#track-btn')?.addEventListener('click', () => {
    const id = $('#track-id')?.value.trim();
    const res = $('#track-result');
    if (!id) { res.style.color = 'crimson'; res.textContent = 'Please enter a tracking ID'; return; }
    const statuses = ['Received by center', 'Under review', 'Submitted to embassy', 'Processed', 'Dispatched'];
    const idx = Math.floor(Math.random() * statuses.length);
    res.style.color = '#111';
    res.textContent = `Status for ${id}: ${statuses[idx]}. (Demo)`;
});

/* ---------- Start Booking CTA focus/scroll ---------- */
$('#start-booking')?.addEventListener('click', (e) => {
    e.preventDefault();
    const s = document.getElementById('appointment');
    if (s) s.scrollIntoView({ behavior: 'smooth', block: 'start' });
});
