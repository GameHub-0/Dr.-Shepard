'use strict';
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const menu = $('.menu-toggle');
const nav = $('#nav');
function closeMenu() { menu.setAttribute('aria-expanded', 'false'); nav.classList.remove('is-open'); }
menu.addEventListener('click', () => { const open = menu.getAttribute('aria-expanded') !== 'true'; menu.setAttribute('aria-expanded', String(open)); nav.classList.toggle('is-open', open); });
$$('a', nav).forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => { if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') { closeMenu(); menu.focus(); } });
document.addEventListener('click', event => { if (!event.target.closest('.header')) closeMenu(); });

let dialogTrigger;
function openDialog(dialog, trigger) { dialogTrigger = trigger; dialog.showModal(); document.body.style.overflow = 'hidden'; }
$$('dialog').forEach(dialog => {
  $('[data-close]', dialog).addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) { const box = dialog.getBoundingClientRect(); if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close(); } });
  dialog.addEventListener('close', () => { document.body.style.overflow = ''; if (dialog.id === 'video-dialog') $('#video-container').replaceChildren(); dialogTrigger?.focus(); });
});
$$('[data-video-open]').forEach(button => button.addEventListener('click', () => {
  const iframe = document.createElement('iframe');
  iframe.src = 'https://player.vimeo.com/video/1021017823?h=33bc082e94&autoplay=1&dnt=1';
  iframe.title = 'The Freedom Fellows, official Benedictine College film';
  iframe.allow = 'autoplay; fullscreen; picture-in-picture';
  iframe.allowFullscreen = true;
  iframe.referrerPolicy = 'strict-origin-when-cross-origin';
  $('#video-container').replaceChildren(iframe);
  openDialog($('#video-dialog'), button);
}));

$$('[data-interest]').forEach(link => link.addEventListener('click', () => { $('#interest').value = link.dataset.interest; }));
$('#inquiry-form').addEventListener('submit', event => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const data = new FormData(form);
  $('#inquiry-output').value = `Hello Dr. Shephard,\n\nMy name is ${String(data.get('name')).trim()} and I am reaching out from ${String(data.get('institution')).trim()}.\n\nI would like to discuss: ${data.get('interest')}.\n\n${String(data.get('message')).trim()}\n\nCould we discuss whether this would be a fit and what a next step might look like?\n\nThank you,\n${String(data.get('name')).trim()}`;
  $('#copy-status').textContent = '';
  openDialog($('#inquiry-dialog'), $('button[type="submit"]', form));
});
$('#inquiry-fields').disabled = false;
$('#copy-inquiry').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText($('#inquiry-output').value); $('#copy-status').textContent = 'Copied. Open Tyler’s contact form and paste your inquiry.'; }
  catch { $('#inquiry-output').focus(); $('#inquiry-output').select(); $('#copy-status').textContent = 'Please copy the selected text, then paste it into Tyler’s contact form.'; }
});
const info = {
  privacy: {title:'Your privacy.', content:'<p>The inquiry tool prepares text locally in your browser. This website does not send, save, or retain the information you enter. No analytics or marketing cookies are added by this site.</p><p>The video player loads only after you choose to watch. Vimeo and the hosting provider may process technical information under their own policies. Contacting Tyler takes you to Benedictine College’s Formstack form, where that service’s privacy terms apply.</p><p>Clear the form or close the tab to discard your draft.</p>'},
  credits: {title:'Sources & media credits.', content:'<p>Professional biography and academic roles are based on Benedictine College’s official publications. The consulting formats are proposed areas for discussion, not confirmed commercial offerings or promises of results.</p><div class="info-links"><a href="https://www.benedictine.edu/person/tyler-shephard" target="_blank" rel="noopener noreferrer">Official biography and portrait · Benedictine College</a><a href="https://www.benedictine.edu/academics/centers/human-flourishing" target="_blank" rel="noopener noreferrer">Center for Human Flourishing</a><a href="https://media.benedictine.edu/benedictine-college-announces-new-center-for-human-flourishing" target="_blank" rel="noopener noreferrer">Center announcement · October 27, 2026</a><a href="https://www.benedictine.edu/academics/programs-distinction/freedom" target="_blank" rel="noopener noreferrer">Freedom Fellows · program photograph and official video</a><a href="https://www.linkedin.com/feed/update/urn:li:activity:7083505115667562497/" target="_blank" rel="noopener noreferrer">Tyler speaking at Saint Louis University’s Upward Bound program · LinkedIn photograph</a></div><p>The Meet Tyler classroom photograph was supplied by the site owner. The 15-week pathway is adapted from the supplied Center for Human Flourishing: Character Beyond Competition presentation. College media remains attributed to its source; this site does not imply an institutional endorsement.</p>'}
};
$$('[data-info]').forEach(button => button.addEventListener('click', () => { const entry = info[button.dataset.info]; $('#info-title').textContent = entry.title; $('#info-content').innerHTML = entry.content; openDialog($('#info-dialog'), button); }));
$('#year').textContent = new Date().getFullYear();

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => { entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); } }); }, {threshold:0.08});
  $$('.about-copy,.service,.section-heading,.reading-list article,.faq-grid').forEach(element => { if (!reduced.matches) { element.classList.add('reveal-ready'); observer.observe(element); } });
}
let scheduled = false;
function heroDepth() {
  scheduled = false;
  if (reduced.matches || innerWidth < 900) { document.documentElement.style.setProperty('--photo-y', '0px'); document.documentElement.style.setProperty('--note-y', '0px'); return; }
  const progress = Math.min(1, Math.max(0, scrollY / 750));
  document.documentElement.style.setProperty('--photo-y', `${progress * 18}px`);
  document.documentElement.style.setProperty('--note-y', `${progress * -24}px`);
}
addEventListener('scroll', () => { if (!scheduled) { scheduled = true; requestAnimationFrame(heroDepth); } }, {passive:true});
addEventListener('resize', heroDepth);
reduced.addEventListener('change', () => { if (reduced.matches) $$('.reveal-ready').forEach(element => element.classList.add('is-visible')); heroDepth(); });

// Keep the navigation and formation guide in step with normal document scrolling.
const sections = [...document.querySelectorAll('main > section[id]')];
const navLinks = [...nav.querySelectorAll('a[href^="#"]')];
const stageLinks = [...document.querySelectorAll('[data-timeline-link]')];
const stages = [...document.querySelectorAll('.timeline-stage')];
function markCurrent(links, id) {
  links.forEach(link => { if (link.hash === '#' + id) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current'); });
}
let scrollPending = false;
function updateReadingPosition() {
  scrollPending = false;
  const boundary = Math.min(innerHeight * .42, 300);
  const current = sections.filter(section => section.getBoundingClientRect().top <= boundary).at(-1);
  markCurrent(navLinks, current?.id);
  let active = stages.filter(stage => stage.getBoundingClientRect().top <= boundary).at(-1) || stages[0];
  markCurrent(stageLinks, active?.id);
  stages.forEach(stage => stage.classList.toggle('is-current', stage === active));
  document.querySelector('.header').classList.toggle('is-scrolled', scrollY > 20);
}
function requestReadingUpdate() { if (!scrollPending) { scrollPending = true; requestAnimationFrame(updateReadingPosition); } }
addEventListener('scroll', requestReadingUpdate, {passive:true});
addEventListener('resize', requestReadingUpdate);
stageLinks.forEach(link => link.addEventListener('click', () => {
  const target = document.querySelector(link.hash);
  target?.focus({preventScroll:true});
}));
updateReadingPosition();
