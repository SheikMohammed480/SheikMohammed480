// Mobile Menu Toggle
const mobileMenu = document.getElementById('mobile-menu');
const navMenu = document.querySelector('.nav-menu');

mobileMenu.addEventListener('click', () => {
    mobileMenu.classList.toggle('active');
    navMenu.classList.toggle('active');
});

// Close mobile menu when clicking a nav link
document.querySelectorAll('.nav-link').forEach(n => n.addEventListener('click', () => {
    mobileMenu.classList.remove('active');
    navMenu.classList.remove('active');
}));

// Navbar background active state on scroll
window.addEventListener('scroll', () => {
    const navbar = document.getElementById('navbar');
    if (window.scrollY > 50) {
        navbar.style.background = 'rgba(15, 23, 42, 0.95)';
        navbar.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.3)';
    } else {
        navbar.style.background = 'rgba(15, 23, 42, 0.85)';
        navbar.style.boxShadow = 'none';
    }
});

// Active Navigation Link on Scroll
const sections = document.querySelectorAll('section, header');
const navLinks = document.querySelectorAll('.nav-link');

window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        if (pageYOffset >= (sectionTop - 200)) {
            current = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });
});

// Contact form: posts to a Google Apps Script web app that appends a row to a Google Sheet
// (columns: name, email, message, timestamp). The subject is added to the start of the message.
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
        const submitBtn = contactForm.querySelector('button[type="submit"]');
        const name = contactForm.elements['name'].value.trim();
        const subject = contactForm.elements['subject'].value.trim();

        const data = new FormData();
        data.append('name', name);
        data.append('email', contactForm.elements['email'].value.trim());
        data.append('message', (subject ? '[' + subject + '] ' : '') + contactForm.elements['message'].value.trim());

        submitBtn.disabled = true;
        showFormStatus(true, '<i class="fas fa-spinner fa-spin"></i> Sending...');
        try {
            const res = await fetch(contactForm.action, { method: 'POST', body: data });
            if (!res.ok) throw new Error('HTTP ' + res.status);
            showFormStatus(true, '<i class="fas fa-check-circle"></i> Thank you, ' + name.replace(/</g, '&lt;') + '! Your message has been sent. I will get back to you soon.');
            contactForm.reset();
        } catch (err) {
            showFormStatus(false, '<i class="fas fa-triangle-exclamation"></i> Could not send the message. Please email me directly at sheikmohammed480@gmail.com.');
        } finally {
            submitBtn.disabled = false;
            setTimeout(() => { formSuccess.style.display = 'none'; }, 8000);
        }
    });
}

// Earlier projects are hidden until the visitor asks for them
const toggleOld = document.getElementById('toggleOldProjects');
const oldProjects = document.getElementById('oldProjects');
if (toggleOld && oldProjects) {
    toggleOld.addEventListener('click', () => {
        const show = oldProjects.hasAttribute('hidden');
        oldProjects.toggleAttribute('hidden', !show);
        toggleOld.setAttribute('aria-expanded', String(show));
        toggleOld.querySelector('span').textContent = show ? 'Hide earlier projects' : 'Show earlier projects';
    });
}
