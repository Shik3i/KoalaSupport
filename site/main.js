const year = document.querySelector("[data-current-year]");
if (year) year.textContent = String(new Date().getFullYear());

const feedbackEmail = document.body.dataset.feedbackEmail || "";
for (const target of document.querySelectorAll("[data-feedback-address]")) {
  target.textContent = feedbackEmail;
  if (target.tagName === "A") target.href = `mailto:${feedbackEmail}`;
}

const monthlyCost = document.querySelector("[data-monthly-cost]");
if (monthlyCost) {
  const value = (monthlyCost.dataset.monthlyCost || "").trim();
  if (value) {
    monthlyCost.textContent = value;
    const note = document.querySelector("[data-monthly-cost-note]");
    if (note) note.hidden = false;
  }
}

function extensionName(form) {
  if (form.dataset.extension) return form.dataset.extension;
  const heading = form.closest("article")?.querySelector("h3");
  return heading ? heading.textContent.trim() : "KoalaStuff";
}

function ratingOf(form) {
  const checked = form.querySelector('input[type="radio"]:checked');
  return checked ? checked.value : "";
}

function buildMessage(form) {
  const name = extensionName(form);
  const rating = ratingOf(form);
  const text = (form.querySelector("textarea")?.value || "").trim();
  const lines = [];
  if (rating) {
    lines.push(`Rating: ${rating} / 5`);
    lines.push(`Extension: ${name}`);
  } else {
    lines.push(`Topic: ${name}`);
  }
  if (text) {
    lines.push("", text);
  }
  lines.push("", "— sent from https://support.koalastuff.net");
  const subject = rating
    ? `KoalaStuff feedback: ${name} (${rating}/5)`
    : `KoalaStuff feedback: ${name}`;
  return { subject, body: lines.join("\n") };
}

for (const form of document.querySelectorAll("form.feedback")) {
  const status = form.querySelector(".feedback-status");
  const copyButton = form.querySelector("[data-copy]");

  const setStatus = (text) => {
    if (status) status.textContent = text;
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = extensionName(form);
    const rating = ratingOf(form);
    const text = (form.querySelector("textarea")?.value || "").trim();
    if (!rating && !text) {
      setStatus("Pick a star rating or write a short message first.");
      return;
    }
    if (!feedbackEmail) {
      setStatus("No feedback address is configured on this page yet.");
      return;
    }
    const { subject, body } = buildMessage(form);
    const mailto = `mailto:${feedbackEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    if (copyButton) copyButton.hidden = false;
    setStatus(
      rating
        ? `Opening your mail app with your ${rating}/5 rating for ${name} — nothing was sent yet.`
        : `Opening your mail app with your message about ${name} — nothing was sent yet.`,
    );
    window.location.href = mailto;
  });

  copyButton?.addEventListener("click", async () => {
    const { subject, body } = buildMessage(form);
    const payload = feedbackEmail ? `${subject}\n\n${body}` : body;
    try {
      await navigator.clipboard.writeText(payload);
      setStatus("Message copied — paste it into any mail to " + feedbackEmail + ".");
    } catch {
      setStatus("Clipboard is blocked in this browser — select the text and copy it by hand.");
    }
  });

  for (const radio of form.querySelectorAll('input[type="radio"]')) {
    radio.addEventListener("change", () => {
      const name = extensionName(form);
      setStatus(`Rated ${name}: ${radio.value} / 5`);
    });
  }
}
