const sectionLinks = [...document.querySelectorAll<HTMLAnchorElement>('.on-this-page a')];
const readingLineFromTop = 140;

function sectionTop(link: HTMLAnchorElement) {
    return document.getElementById(link.hash.slice(1))?.getBoundingClientRect().top ?? Infinity;
}

function isScrolledToBottom() {
    return innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
}

function markSectionBeingRead() {
    const sectionsStarted = sectionLinks.filter((link) => sectionTop(link) <= readingLineFromTop);
    const linkBeingRead = isScrolledToBottom() ? sectionLinks.at(-1) : sectionsStarted.at(-1) ?? sectionLinks[0];
    for (const link of sectionLinks) {
        if (link === linkBeingRead) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
    }
}

addEventListener('scroll', markSectionBeingRead, { passive: true });
addEventListener('resize', markSectionBeingRead);
markSectionBeingRead();
