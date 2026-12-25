// Sends the contact form to Web3Forms, which emails it to the company.
// "Sent" is shown only after the service confirms it.
(function () {
  const form = document.getElementById('contact-form');
  const button = form.querySelector('button[type=submit]');
  const show = (name, visible) => form.querySelector(name).classList.toggle('d-block', visible);

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    button.disabled = true;
    show('.loading', true);
    show('.error-message', false);
    show('.sent-message', false);
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new FormData(form),
      });
      const reply = await response.json();
      if (!response.ok || reply.success !== true) throw new Error('refused');
      show('.sent-message', true);
      form.reset();
    } catch {
      form.querySelector('.error-message').textContent =
        'Your message was not sent. Please email aneek@nexisa.co.in instead.';
      show('.error-message', true);
    } finally {
      show('.loading', false);
      button.disabled = false;
    }
  });
})();
