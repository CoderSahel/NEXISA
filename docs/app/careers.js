(function () {
  const COMPANY_EMAIL = 'aneek@nexisa.co.in';
  const api = window.NEXISA_API_URL;
  const form = document.getElementById('form');
  const button = form.querySelector('button');
  const status = document.getElementById('status');
  const LABELS = {
    fullName: 'Full name',
    email: 'Email',
    department: 'Department',
    yop: 'Passing-out year',
    domain: 'Domain',
    driveLink: 'Project link',
  };

  const say = (message, kind) => {
    status.textContent = message;
    status.className = kind || '';
  };

  const showErrors = (errors) => {
    for (const name of Object.keys(LABELS)) {
      const input = form.elements[name];
      document.getElementById(`${name}-error`).textContent = errors[name] || '';
      if (errors[name]) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');
    }
    const first = Object.keys(LABELS).find((name) => errors[name]);
    if (first) form.elements[first].focus();
  };

  const draftEmail = (values) => {
    const lines = Object.keys(LABELS).map((name) => `${LABELS[name]}: ${values[name]}`);
    return `mailto:${COMPANY_EMAIL}?subject=${encodeURIComponent(`Application: ${values.domain}`)}&body=${encodeURIComponent(lines.join('\r\n'))}`;
  };

  if (!api) {
    button.textContent = 'Prepare my email';
    document.getElementById('how').textContent =
      `This form writes your application as an email to ${COMPANY_EMAIL}. You send it yourself from your email app.`;
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const { values, errors, ok } = NexisaValidation.checkRegister(Object.fromEntries(new FormData(form)));
    showErrors(errors);
    if (!ok) return say('Please correct the marked fields.', 'error');

    if (!api) {
      window.location.href = draftEmail(values);
      return say(`Not sent yet. Your email app should open with a draft: press send there. If nothing opens, write to ${COMPANY_EMAIL}.`);
    }

    button.disabled = true;
    say('Sending. The first try can take a minute.');
    try {
      const response = await fetch(`${api}/api/register/create-register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const reply = await response.json();
      if (response.ok && reply.success === true) {
        form.reset();
        say(reply.message, 'success');
      } else {
        showErrors(reply.errors || {});
        say(`Not sent. ${reply.message || 'Please try again later.'}`, 'error');
      }
    } catch {
      say(`We could not confirm that your application arrived. Please try again, or write to ${COMPANY_EMAIL}.`, 'error');
    } finally {
      button.disabled = false;
    }
  });
})();
