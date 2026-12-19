/* ==========================================================================
   G. Contact: a small form in a pop-up. The site has no server, so sending
   opens the visitor's own email app with the message already written.
   ========================================================================== */
const CONTACT_EMAIL = ['dylan.jason.zandbergen', 'gmail.com'].join('@');   // kept in two parts so simple address scrapers miss it

const contactDlg = $('contact'), contactForm = $('contactForm'), contactStatus = $('contactStatus');
const contactDirect = $('contactDirect');
contactDirect.href = `mailto:${CONTACT_EMAIL}`; contactDirect.textContent = CONTACT_EMAIL;

function openContact() {
  contactStatus.textContent = '';
  contactDlg.showModal();
  contactForm.elements.name.focus();
}
document.addEventListener('click', (e) => {     // any "Contact me" / "Get in touch" button opens the form
  if (e.target.closest('[data-contact]')) openContact();
});
contactDlg.addEventListener('click', (e) => {   // the close button, or a click on the dimmed backdrop around the form
  if (e.target.closest('[data-close]') || e.target === contactDlg) contactDlg.close();
});

contactForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const { name, email, message } = Object.fromEntries(new FormData(contactForm));
  const subject = `Portfolio message from ${name.trim()}`;
  const body = `${message.trim()}\n\n${name.trim()}\n${email.trim()}`;
  location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  contactStatus.textContent = 'Your email app should open with the message ready. Just press send there.';
});
contactDlg.addEventListener('close', () => { if (contactStatus.textContent) contactForm.reset(); });
