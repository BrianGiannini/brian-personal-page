function initCards() {
    hydrateOrRender('work-grid', portfolioData.work);
    hydrateOrRender('projects-grid', portfolioData.projects);
    hydrateOrRender('personal-grid', portfolioData.personal);
    setupProjectFilters();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCards);
} else {
    initCards();
}

function hydrateOrRender(containerId, items) {
    const container = document.getElementById(containerId);
    if (!container) return;

    // Static cards are pre-rendered in index.html by scripts/sync-cards.mjs.
    // Fall back to client-side rendering only if the container is empty.
    if (!container.querySelector('.card')) {
        container.innerHTML = items.map(item => {
            const isExternal = Boolean(item.external);
            const noHoverClass = item.noHover ? 'no-hover' : '';
            const externalClass = isExternal ? 'is-external' : '';
            const categoryAttr = item.category ? `data-category="${item.category}"` : '';
            const imgClasses = item.blendC || '';
            const coverClass = item.cover ? 'cover' : '';
            const coverStyle = item.cover ? `style="object-position: ${item.cover}"` : '';
            const targetAttr = isExternal ? 'target="_blank" rel="noopener noreferrer"' : '';
            const labelAttr = item.label ? `data-label="${item.label}"` : '';
            const iconId = isExternal ? '#icon-external-link' : '#icon-arrow-right';
            const arrowSVG = `
                <span class="card-arrow" ${labelAttr} aria-hidden="true">
                    <svg width="20" height="20" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">
                        <use href="${iconId}"></use>
                    </svg>
                </span>
            `;
            const titleHtml = item.link
                ? `<h3><a class="card-title-link" href="${item.link}" ${targetAttr}>${item.title}</a></h3>`
                : `<h3>${item.title}</h3>`;

            return `
                <article class="card glass-card ${noHoverClass} ${externalClass}" ${categoryAttr}>
                    <div class="card-img-wrapper ${coverClass}">
                        <img src="${item.image}" alt="${item.title}" class="${imgClasses} ${item.imageDark ? 'img-light' : ''}" ${coverStyle} loading="lazy" decoding="async">
                        ${item.imageDark ? `<img src="${item.imageDark}" alt="${item.title}" class="${imgClasses} img-dark" ${coverStyle} loading="lazy" decoding="async">` : ''}
                    </div>
                    <div class="card-content">
                        ${titleHtml}
                        <p class="card-desc">${item.description}</p>
                        <button type="button" class="card-more" hidden aria-expanded="false">More</button>
                        <div class="card-footer">
                            <span class="meta">${item.meta ?? ''}</span>
                            ${item.link && !item.noHover ? arrowSVG : ''}
                        </div>
                    </div>
                </article>
            `;
        }).join('');
    }

    setupMoreButtons(container);
    setupCollapsible(containerId);
}

function setupMoreButtons(container) {
    const cards = [...container.querySelectorAll('.card')];
    const refresh = () => {
        const visibleCards = cards.filter(c => !c.hidden);
        visibleCards.forEach(card => {
            const desc = card.querySelector('.card-desc');
            const btn = card.querySelector('.card-more');
            if (!desc || !btn || card.classList.contains('expanded')) return;
            btn.hidden = desc.scrollHeight <= desc.clientHeight + 1;
        });

        container.style.gridAutoRows = '';
        const unexpanded = visibleCards.filter(c => !c.classList.contains('expanded'));
        const tallest = unexpanded.length ? Math.max(...unexpanded.map(c => c.offsetHeight)) : 0;
        if (tallest > 0 && visibleCards.length > 1) {
            container.style.gridAutoRows = `${tallest}px`;
        }
        container.dispatchEvent(new Event('cards-resized'));
    };

    container.addEventListener('click', e => {
        const btn = e.target.closest('.card-more');
        if (!btn) return;
        e.preventDefault();
        e.stopPropagation();
        const card = btn.closest('.card');
        const open = !card.classList.contains('expanded');
        card.classList.toggle('expanded', open);
        btn.textContent = open ? 'Less' : 'More';
        btn.setAttribute('aria-expanded', String(open));
        container.dispatchEvent(new Event('cards-resized'));
    });

    container.addEventListener('cards-filtered', refresh);
    refresh();
    window.addEventListener('resize', refresh);
    window.addEventListener('load', refresh);
    if (document.fonts) document.fonts.ready.then(refresh);
}

function setupCollapsible(containerId) {
    const container = document.getElementById(containerId);
    if (!container || !container.querySelector('.card')) return;

    const itemNoun = containerId === 'work-grid' ? 'roles' : 'projects';
    const chevronIcon = `
        <svg width="18" height="18" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <use href="#icon-arrow-down"></use>
        </svg>
    `;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'section-expand-btn';
    btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = `<span class="expand-label">Show all</span>${chevronIcon}`;
    container.parentNode.insertBefore(btn, container.nextSibling);

    const labelEl = btn.querySelector('.expand-label');
    let expanded = false;

    const getVisibleCards = () => [...container.querySelectorAll('.card')].filter(c => !c.hidden);

    const collapsedHeight = () => {
        const visibleCards = getVisibleCards();
        if (!visibleCards.length) return 0;
        const style = getComputedStyle(container);
        const cardHeight = visibleCards[0].offsetHeight;
        const gap = parseFloat(style.rowGap) || 0;
        const columns = style.gridTemplateColumns.split(' ').length;
        const rows = columns === 1 ? 3 : 1;
        return (cardHeight + gap) * rows + cardHeight * 0.55;
    };

    const syncLabel = (count) => {
        labelEl.textContent = expanded ? 'Show fewer' : `Show all ${count} ${itemNoun}`;
        btn.setAttribute('aria-expanded', String(expanded));
        btn.classList.toggle('expanded', expanded);
    };

    const update = () => {
        const visibleCards = getVisibleCards();
        syncLabel(visibleCards.length);

        if (expanded) container.classList.remove('collapsed');
        const fullHeight = container.scrollHeight;
        const limit = collapsedHeight();
        const phoneOnly = container.dataset.collapse === 'phone' && !window.matchMedia('(max-width: 720px)').matches;

        if (phoneOnly || visibleCards.length <= 1 || fullHeight <= limit + 16) {
            btn.hidden = true;
            container.classList.remove('collapsed');
            container.style.maxHeight = '';
            return;
        }

        btn.hidden = false;
        if (expanded) {
            container.classList.remove('collapsed');
            container.style.maxHeight = `${fullHeight}px`;
        } else {
            container.classList.add('collapsed');
            container.style.maxHeight = `${limit}px`;
        }
    };

    btn.addEventListener('click', () => {
        expanded = !expanded;
        update();

        if (!expanded) {
            const sectionTop = container.offsetTop - 110;
            if (window.scrollY > sectionTop) {
                window.scrollTo({ top: sectionTop, behavior: 'smooth' });
            }
        }
    });

    update();
    window.addEventListener('resize', update);
    container.addEventListener('cards-resized', update);
    window.addEventListener('load', update);
}

function setupProjectFilters() {
    const filterButtons = [...document.querySelectorAll('.filter-btn')];
    const grid = document.getElementById('projects-grid');
    if (!filterButtons.length || !grid) return;

    const cards = [...grid.querySelectorAll('.card')];

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const filter = btn.dataset.filter;
            filterButtons.forEach(b => {
                const isActive = b === btn;
                b.classList.toggle('active', isActive);
                b.setAttribute('aria-pressed', String(isActive));
            });

            cards.forEach(card => {
                const match = filter === 'all' || card.dataset.category === filter;
                card.hidden = !match;
            });

            grid.dispatchEvent(new Event('cards-filtered'));
        });
    });
}
