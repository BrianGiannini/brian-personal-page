document.addEventListener('DOMContentLoaded', () => {
    const navbar = document.getElementById('navbar');
    const sections = [...document.querySelectorAll('main section[id]')];
    const navLinks = [...document.querySelectorAll('.nav-links li a')];

    const setActive = (id) => {
        navLinks.forEach((a) => {
            a.classList.toggle('active', a.getAttribute('href') === `#${id}`);
        });
    };

    const updateOnScroll = () => {
        const y = window.scrollY;
        if (navbar) navbar.classList.toggle('scrolled', y > 12);

        if (!sections.length || !navLinks.length) return;

        if (window.innerHeight + Math.round(y) >= document.documentElement.scrollHeight - 4) {
            setActive(sections[sections.length - 1].id);
            return;
        }

        const trigger = y + 160;
        let current = sections[0].id;
        for (const section of sections) {
            if (section.offsetTop <= trigger) {
                current = section.id;
            }
        }
        setActive(current);
    };

    updateOnScroll();
    window.addEventListener('scroll', updateOnScroll, { passive: true });
    window.addEventListener('resize', updateOnScroll, { passive: true });

    // Smooth scroll for in-page navigation links
    document.querySelectorAll('.nav-links a, .nav-logo, .hero-cta-primary, .card-title-link[href^="#"], .footer-links a[href^="#"]').forEach(link => {
        link.addEventListener('click', (e) => {
            const targetHref = link.getAttribute('href');
            if (targetHref && targetHref.startsWith('#')) {
                e.preventDefault();
                if (targetHref === '#' || targetHref === '#about') {
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                    history.pushState(null, '', window.location.pathname);
                } else {
                    const targetEl = document.querySelector(targetHref);
                    if (targetEl) {
                        const navOffset = 84;
                        const offsetPosition = targetEl.getBoundingClientRect().top + window.scrollY - navOffset;
                        window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
                        history.pushState(null, '', targetHref);
                    }
                }
            }
        });
    });

    const heroProfile = document.querySelector('.profile-frame');
    const navLogo = document.querySelector('.nav-logo');

    if (heroProfile && navLogo && 'IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                navLogo.classList.toggle('visible', !entry.isIntersecting);
            });
        }, {
            root: null,
            threshold: 0,
            rootMargin: '-72px 0px 0px 0px'
        });
        observer.observe(heroProfile);
    }
});
