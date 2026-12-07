/* Shared settings for all three pages. Only public configuration belongs here. */
const SITE = {
  preview: true,
  email: 'harmontownfoodpantry@yahoo.com',
  donationUrl: '',
  nextDistribution: '', // Confirmed YYYY-MM-DD only.
  distributionTime: '',
  contactEndpoint: '' // Configured HTTPS form-service endpoint; never private credentials.
};

const $ = selector => document.querySelector(selector);
const validHttps = value => { try { return new URL(value).protocol === 'https:'; } catch { return false; } };
$('#year').textContent = new Date().getFullYear();
$('#preview-bar').hidden = !SITE.preview;
document.querySelectorAll('[data-email]').forEach(a => { a.href = 'mailto:' + SITE.email; if (a.textContent.includes('@')) a.textContent = SITE.email; });
if ($('#distribution-date') && /^\d{4}-\d{2}-\d{2}$/.test(SITE.nextDistribution)) {
  const date = new Date(SITE.nextDistribution + 'T12:00:00');
  if (!Number.isNaN(date.valueOf()) && date.toLocaleDateString('en-CA') === SITE.nextDistribution) {
    const today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Chicago' });
    const box = $('#distribution-date'); box.hidden = false;
    const label = document.createElement('strong'); label.textContent = SITE.nextDistribution < today ? 'Previous distribution — check for updates' : 'Next confirmed distribution';
    const value = document.createElement('p'); value.className = 'date-box'; value.textContent = date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
    const time = document.createElement('p'); time.className = 'small'; time.textContent = SITE.distributionTime;
    box.append(label, value, time);
  }
}

// Carry volunteer intent between actual pages without putting contact details in URLs.
document.querySelectorAll('[data-topic]').forEach(link => link.addEventListener('click', () => {
  try { sessionStorage.setItem('pantry-contact-topic', link.dataset.topic); } catch { /* Storage is optional. */ }
}));
const contactForm = $('#contact-form');
if (contactForm) {
  try {
    const topic = sessionStorage.getItem('pantry-contact-topic');
    if (topic && !$('#message').value) $('#message').value = 'Hello! I would like to ask about ' + topic.toLowerCase() + '. ';
    sessionStorage.removeItem('pantry-contact-topic');
  } catch { /* Form still works when storage is disabled. */ }
  const directDelivery = validHttps(SITE.contactEndpoint);
  if (directDelivery) {
    $('#contact-mode').textContent = 'Your message will be sent through the pantry’s connected form service.';
    $('#message-button').textContent = 'Send message ↗';
    contactForm.action = SITE.contactEndpoint; contactForm.method = 'POST';
  }
  contactForm.addEventListener('submit', e => {
    if (directDelivery) return; // Service handles actual delivery and confirmation.
    e.preventDefault();
    const data = new FormData(contactForm);
    const name = [data.get('firstName'), data.get('lastName')].filter(Boolean).join(' ');
    const body = 'Name: ' + name + '\nReply email: ' + data.get('email') + '\n\n' + data.get('message');
    window.location.href = 'mailto:' + SITE.email + '?subject=' + encodeURIComponent('Website inquiry from ' + name) + '&body=' + encodeURIComponent(body);
    $('#form-status').textContent = 'Your email app should open with a draft. Nothing has been sent by this website. Review and send the email there, or email ' + SITE.email + ' directly.';
  });
}
if ($('#share-button')) $('#share-button').addEventListener('click', async () => {
  const url = new URL('index.html', location.href).href;
  try {
    if (navigator.share) await navigator.share({ title: 'Harmontown Food Pantry', url });
    else if (navigator.clipboard && location.protocol !== 'file:') { await navigator.clipboard.writeText(url); $('#share-status').textContent = 'Website link copied.'; }
    else $('#share-status').textContent = 'Copy the website address from your browser to share it.';
  } catch (error) { if (error.name !== 'AbortError') $('#share-status').textContent = 'Copy the website address from your browser to share it.'; }
});
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.remove('waiting'); observer.unobserve(entry.target); }
  }), { threshold: .08 });
  document.querySelectorAll('.reveal').forEach(el => { if (el.getBoundingClientRect().top > window.innerHeight) el.classList.add('waiting'); observer.observe(el); });
  document.documentElement.classList.add('motion-ready');
}

const givebutterLink = document.querySelector('#givebutter-campaign-link');
if (givebutterLink && validHttps(SITE.donationUrl)) {
  givebutterLink.href = SITE.donationUrl; givebutterLink.textContent = 'Donate through Givebutter';
  givebutterLink.target = '_blank'; givebutterLink.rel = 'noopener noreferrer';
  document.querySelector('#givebutter-status').textContent = 'Donations processed through the pantry’s Givebutter campaign.';
}
document.querySelectorAll('[data-copy]').forEach(button => button.addEventListener('click', async () => {
  const status = document.getElementById(button.dataset.status);
  try {
    if (!navigator.clipboard) throw new Error('Clipboard unavailable');
    await navigator.clipboard.writeText(button.dataset.copy);
    status.textContent = 'Copied ' + button.dataset.copy;
  } catch { status.textContent = 'Select and copy the displayed tag: ' + button.dataset.copy; }
}));
