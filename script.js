/* ==========================================================================
   Gaurav Ojha Portfolio — JavaScript
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {

    // ==========================================================================
    // 1. Mobile navigation
    // ==========================================================================
    const navToggle = document.querySelector('.mobile-nav-toggle');
    const primaryNav = document.getElementById('primary-navigation');
    const navLinks = document.querySelectorAll('.nav-link');

    if (navToggle && primaryNav) {
        navToggle.addEventListener('click', () => {
            const opened = navToggle.getAttribute('aria-expanded') === 'true';
            navToggle.setAttribute('aria-expanded', !opened);
            navToggle.classList.toggle('open');
            primaryNav.classList.toggle('open');
        });
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navToggle.setAttribute('aria-expanded', 'false');
                navToggle.classList.remove('open');
                primaryNav.classList.remove('open');
            });
        });
    }

    // ==========================================================================
    // 2. Header scroll state + back-to-top
    // ==========================================================================
    const header = document.getElementById('header');
    const backToTop = document.getElementById('back-to-top');

    const handleScroll = () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
        if (backToTop) {
            if (window.scrollY > 500) backToTop.classList.add('show');
            else backToTop.classList.remove('show');
        }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    if (backToTop) {
        backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // ==========================================================================
    // 3. Active nav highlight on scroll
    // ==========================================================================
    const sections = document.querySelectorAll('section[id]');
    const navHighlighter = () => {
        const scrollY = window.pageYOffset;
        sections.forEach(current => {
            const h = current.offsetHeight;
            const top = current.offsetTop - 140;
            const id = current.getAttribute('id');
            const link = document.querySelector(`.nav-menu a[href*=${id}]`);
            if (!link) return;
            if (scrollY > top && scrollY <= top + h) link.classList.add('active');
            else link.classList.remove('active');
        });
    };
    window.addEventListener('scroll', navHighlighter, { passive: true });

    // ==========================================================================
    // 4. Architecture Gallery tabs
    // ==========================================================================
    const tabBtns = document.querySelectorAll('.tab-btn');
    const diagrams = document.querySelectorAll('.diagram-container');
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            diagrams.forEach(d => d.classList.remove('active'));
            btn.classList.add('active');
            const target = document.getElementById(btn.getAttribute('data-target'));
            if (target) target.classList.add('active');
        });
    });

    // ==========================================================================
    // 5. Animated counter (hero stats)
    // ==========================================================================
    const easeOutQuad = t => t * (2 - t);
    const animateNumber = (el) => {
        const target = parseFloat(el.dataset.target);
        const isFloat = !Number.isInteger(target);
        const duration = 1400;
        const start = performance.now();
        const tick = (now) => {
            const t = Math.min((now - start) / duration, 1);
            const v = target * easeOutQuad(t);
            el.textContent = isFloat ? v.toFixed(2) : Math.floor(v);
            if (t < 1) requestAnimationFrame(tick);
            else el.textContent = isFloat ? target.toFixed(2) : target;
        };
        requestAnimationFrame(tick);
    };
    const counters = document.querySelectorAll('.stat-value[data-target]');
    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateNumber(entry.target);
                counterObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });
    counters.forEach(c => counterObserver.observe(c));

    // ==========================================================================
    // 6. CGPA bar fill on scroll
    // ==========================================================================
    const cgpaFill = document.querySelector('.cgpa-bar-fill');
    if (cgpaFill) {
        const cgpaObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    cgpaFill.style.width = entry.target.dataset.fill + '%';
                    cgpaObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.4 });
        cgpaObserver.observe(cgpaFill);
    }

    // ==========================================================================
    // 7. Scroll reveal
    // ==========================================================================
    const revealEls = document.querySelectorAll('.reveal');
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(el => revealObserver.observe(el));

    // ==========================================================================
    // 8. Certificate lightbox
    // ==========================================================================
    const certCards = Array.from(document.querySelectorAll('.cert-card'));
    const lightbox = document.getElementById('lightbox');
    const lbViewer = document.getElementById('lb-viewer');
    const lbTitle = document.getElementById('lb-title');
    const lbIssuer = document.getElementById('lb-issuer');
    const lbDate = document.getElementById('lb-date');
    const lbId = document.getElementById('lb-id');
    const lbCounter = document.getElementById('lb-counter');
    const lbPrev = document.getElementById('lb-prev');
    const lbNext = document.getElementById('lb-next');
    let lbIndex = 0;

    const buildCertList = () => certCards.map(card => ({
        src: card.dataset.cert,
        name: card.dataset.certName,
        issuer: card.dataset.certIssuer,
        date: card.dataset.certDate,
        id: card.dataset.certId,
        type: card.dataset.certType
    }));

    const openLightbox = (index) => {
        const list = buildCertList();
        lbIndex = (index + list.length) % list.length;
        const cert = list[lbIndex];
        lbTitle.textContent = cert.name;
        lbIssuer.textContent = cert.issuer;
        lbDate.textContent = cert.date;
        lbId.textContent = cert.id;
        lbCounter.textContent = `${lbIndex + 1} / ${list.length}`;

        lbViewer.innerHTML = '';
        if (cert.type === 'image') {
            const img = document.createElement('img');
            img.src = cert.src;
            img.alt = cert.name + ' certificate';
            img.loading = 'eager';
            lbViewer.appendChild(img);
        } else if (cert.type === 'pdf') {
            const iframe = document.createElement('iframe');
            iframe.src = cert.src;
            iframe.title = cert.name + ' certificate';
            iframe.setAttribute('aria-label', cert.name + ' certificate PDF');
            lbViewer.appendChild(iframe);
        } else if (cert.type === 'external') {
            // Open external verification URL in a new tab
            window.open(cert.src, '_blank', 'noopener,noreferrer');
            return;
        }

        lightbox.hidden = false;
        document.body.style.overflow = 'hidden';
        // Focus management
        setTimeout(() => lightbox.querySelector('.lightbox-close')?.focus(), 50);
    };

    const closeLightbox = () => {
        lightbox.hidden = true;
        document.body.style.overflow = '';
        lbViewer.innerHTML = '';
    };

    certCards.forEach((card, i) => {
        card.addEventListener('click', () => openLightbox(i));
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openLightbox(i);
            }
        });
    });

    // Lightbox controls
    lightbox.querySelectorAll('[data-close]').forEach(el => {
        el.addEventListener('click', closeLightbox);
    });
    lbPrev.addEventListener('click', (e) => { e.stopPropagation(); openLightbox(lbIndex - 1); });
    lbNext.addEventListener('click', (e) => { e.stopPropagation(); openLightbox(lbIndex + 1); });

    document.addEventListener('keydown', (e) => {
        if (lightbox.hidden) return;
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowLeft') openLightbox(lbIndex - 1);
        if (e.key === 'ArrowRight') openLightbox(lbIndex + 1);
    });

    // ==========================================================================
    // 9. Contact form (FormSubmit AJAX)
    // ==========================================================================
    const contactForm = document.getElementById('contact-form');
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toast-message');
    const submitBtn = document.getElementById('contact-submit');
    const submitLabel = submitBtn ? submitBtn.innerHTML : null;

    const showToast = (msg, kind = 'ok') => {
        if (!toast) return;
        toastMessage.textContent = msg;
        toast.classList.add('show');
        toast.style.borderColor = kind === 'warn' ? 'var(--warning)' : kind === 'err' ? '#ef4444' : 'var(--success)';
        setTimeout(() => toast.classList.remove('show'), 4200);
    };

    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = document.getElementById('form-name').value.trim();
            const email = document.getElementById('form-email').value.trim();
            const message = document.getElementById('form-message').value.trim();

            // Client-side validation
            if (!name || !email || !message) {
                showToast('Please fill in all fields.', 'warn');
                return;
            }
            const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
            if (!emailOk) {
                showToast('Please enter a valid email address.', 'warn');
                return;
            }

            // Lock button + show sending state
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="4.93" y1="4.93" x2="7.76" y2="7.76"/><line x1="16.24" y1="16.24" x2="19.07" y2="19.07"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/><line x1="4.93" y1="19.07" x2="7.76" y2="16.24"/><line x1="16.24" y1="7.76" x2="19.07" y2="4.93"/></svg> Sending…';
            }

            try {
                const formData = new FormData(contactForm);
                const res = await fetch(contactForm.action, {
                    method: 'POST',
                    body: formData,
                    headers: { 'Accept': 'application/json' }
                });
                if (res.ok) {
                    showToast('Message sent — I’ll reply within 24 hours.', 'ok');
                    contactForm.reset();
                } else {
                    throw new Error('FormSubmit returned ' + res.status);
                }
            } catch (err) {
                // Fallback to mailto so message isn't lost
                const subject = encodeURIComponent(`Portfolio inquiry from ${name}`);
                const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}\n\n— Sent from portfolio contact form`);
                window.location.href = `mailto:gauravojhavaranasi@gmail.com?subject=${subject}&body=${body}`;
                showToast('Sending failed — opening your email client instead.', 'warn');
            } finally {
                if (submitBtn && submitLabel) {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = submitLabel;
                }
            }
        });
    }

    // ==========================================================================
    // 10. Particle background (lightweight)
    // ==========================================================================
    const canvas = document.getElementById('bg-canvas');
    if (canvas && window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
        const ctx = canvas.getContext('2d');
        let particles = [];
        let w, h;

        const resize = () => {
            w = canvas.width = window.innerWidth;
            h = canvas.height = window.innerHeight;
        };
        resize();
        window.addEventListener('resize', resize);

        const count = Math.min(70, Math.floor((w * h) / 24000));
        for (let i = 0; i < count; i++) {
            particles.push({
                x: Math.random() * w,
                y: Math.random() * h,
                vx: (Math.random() - 0.5) * 0.25,
                vy: (Math.random() - 0.5) * 0.25,
                r: Math.random() * 1.5 + 0.5,
                color: ['#6366f1', '#2dd4bf', '#8b5cf6', '#06b6d4'][Math.floor(Math.random() * 4)]
            });
        }

        const draw = () => {
            ctx.clearRect(0, 0, w, h);
            particles.forEach(p => {
                p.x += p.vx; p.y += p.vy;
                if (p.x < 0 || p.x > w) p.vx *= -1;
                if (p.y < 0 || p.y > h) p.vy *= -1;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fillStyle = p.color;
                ctx.fill();
            });
            // Connections
            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    const a = particles[i], b = particles[j];
                    const dx = a.x - b.x, dy = a.y - b.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < 130) {
                        ctx.beginPath();
                        ctx.moveTo(a.x, a.y);
                        ctx.lineTo(b.x, b.y);
                        ctx.strokeStyle = `rgba(99, 102, 241, ${0.12 * (1 - dist / 130)})`;
                        ctx.lineWidth = 0.5;
                        ctx.stroke();
                    }
                }
            }
            requestAnimationFrame(draw);
        };
        draw();
    }

});
