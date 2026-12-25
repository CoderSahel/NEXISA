const applied = new Set(); // forgotten when the page is closed
const meaning = document.getElementById("meaning");
const output = document.getElementById("reply");

document.getElementById("form").addEventListener("submit", (event) => {
  event.preventDefault();
  const body = Object.fromEntries(new FormData(event.target));
  const { values, errors, ok } = NexisaValidation.checkRegister(body);

  let status = 201;
  let reply = { success: true, message: "Your application has been received." };
  let words = "Accepted. A real server would now store it for 90 days.";
  if (!ok) {
    status = 400;
    reply = { success: false, message: "Please correct the form.", errors };
    words = "Refused, because something is missing or wrong.";
  } else if (applied.has(values.email)) {
    status = 409;
    reply = {
      success: false,
      message: "This email has already applied. You can apply again 90 days after your last application.",
    };
    words = "Refused, because this email has already applied.";
  } else {
    applied.add(values.email);
  }

  meaning.textContent = words;
  output.textContent = `HTTP ${status}\n${JSON.stringify(reply, null, 2)}`;
  output.hidden = false;
});
