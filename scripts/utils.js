const EMAIL_ADDRESS = 'contact@briangiannini.com';

function copyEmail(e) {
    if (!navigator.clipboard || !navigator.clipboard.writeText) {
        return; // Fall back to native mailto: link
    }
    e.preventDefault();
    const trigger = e.currentTarget;

    navigator.clipboard.writeText(EMAIL_ADDRESS).then(() => {
        if (trigger.id === 'email-btn') {
            trigger.classList.add('copied');
            clearTimeout(trigger._copiedTimer);
            trigger._copiedTimer = setTimeout(() => trigger.classList.remove('copied'), 2000);

            const tooltip = document.getElementById('copy-tooltip');
            if (tooltip) {
                tooltip.style.opacity = '1';
                clearTimeout(tooltip._hideTimer);
                tooltip._hideTimer = setTimeout(() => { tooltip.style.opacity = '0'; }, 2000);
            }
            return;
        }

        const label = trigger.querySelector('.hire-email-label');
        if (label) {
            const original = label.dataset.original || label.textContent;
            label.dataset.original = original;
            label.textContent = 'Copied to clipboard!';
            clearTimeout(trigger._copiedTimer);
            trigger._copiedTimer = setTimeout(() => { label.textContent = original; }, 2200);
        }
    }).catch(() => {
        window.location.href = `mailto:${EMAIL_ADDRESS}`;
    });
}

document.addEventListener('DOMContentLoaded', () => {
    const emailBtn = document.getElementById('email-btn');
    if (emailBtn) {
        emailBtn.addEventListener('click', copyEmail);
    }

    document.querySelectorAll('[data-copy-email]').forEach((btn) => {
        btn.addEventListener('click', copyEmail);
    });
});
