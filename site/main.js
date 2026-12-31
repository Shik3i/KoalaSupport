const year = document.querySelector("[data-current-year]");
if (year) year.textContent = String(new Date().getFullYear());

const feedbackEmail = document.body.dataset.feedbackEmail || "";
for (const target of document.querySelectorAll("[data-feedback-address]")) {
  target.textContent = feedbackEmail;
  if (target.tagName === "A") target.href = `mailto:${feedbackEmail}`;
}

// Optional monthly total: the row stays hidden until data-monthly-cost is filled in.
const costValue = (document.querySelector("[data-monthly-cost]")?.dataset.monthlyCost || "").trim();
if (costValue) {
  const value = document.querySelector("[data-monthly-cost]");
  const row = document.querySelector("[data-monthly-cost-row]");
  if (value) value.textContent = costValue;
  if (row) row.hidden = false;
}

const ratingWords = { 1: "nope", 2: "meh", 3: "fine", 4: "good", 5: "love it" };

function extensionName(form) {
  if (form.dataset.extension) return form.dataset.extension;
  return form.closest(".row")?.querySelector("h3")?.textContent.trim() || "KoalaStuff";
}

function ratingOf(form) {
  return form.querySelector('input[type="radio"]:checked')?.value || "";
}

function buildMessage(form) {
  const name = extensionName(form);
  const rating = ratingOf(form);
  const text = (form.querySelector("textarea")?.value || "").trim();
  const lines = [];
  if (rating) {
    lines.push(`Rating: ${rating} / 5 (${ratingWords[rating]})`);
    lines.push(`Extension: ${name}`);
  } else {
    lines.push(`Topic: ${name}`);
  }
  if (text) lines.push("", text);
  lines.push("", "sent from https://support.koalastuff.net");
  return {
    subject: rating ? `KoalaStuff feedback: ${name} (${rating}/5)` : `KoalaStuff feedback: ${name}`,
    body: lines.join("\n"),
  };
}

for (const form of document.querySelectorAll("form.rate")) {
  const status = form.querySelector(".status");
  const copyButton = form.querySelector("[data-copy]");
  const word = form.querySelector(".rating-word");
  const setStatus = (text) => {
    if (status) status.textContent = text;
  };

  const submit = form.querySelector('button[type="submit"]');
  const textarea = form.querySelector("textarea");
  const syncSubmit = () => {
    if (!submit) return;
    const ready = Boolean(ratingOf(form) || (textarea?.value || "").trim());
    submit.disabled = !ready;
  };

  for (const radio of form.querySelectorAll('input[type="radio"]')) {
    radio.addEventListener("change", () => {
      if (word) word.textContent = `${radio.value} / 5 — ${ratingWords[radio.value]}`;
      syncSubmit();
    });
  }
  textarea?.addEventListener("input", syncSubmit);
  syncSubmit();

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const rating = ratingOf(form);
    const text = (form.querySelector("textarea")?.value || "").trim();
    if (!rating && !text) {
      const hasStars = Boolean(form.querySelector('input[type="radio"]'));
      setStatus(hasStars ? "Pick a rating or write a line first." : "Write a line first.");
      return;
    }
    if (!feedbackEmail) {
      setStatus("No feedback address configured.");
      return;
    }
    const { subject, body } = buildMessage(form);
    if (copyButton) copyButton.hidden = false;
    setStatus("Opening your mail app. Nothing sent yet.");
    window.location.href = `mailto:${feedbackEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });

  copyButton?.addEventListener("click", async () => {
    const { subject, body } = buildMessage(form);
    const payload = `${subject}\n\n${body}`;
    try {
      await navigator.clipboard.writeText(payload);
      setStatus(`Copied. Paste it into a mail to ${feedbackEmail}.`);
    } catch {
      const field = form.querySelector("textarea");
      if (field) {
        field.value = payload;
        field.select();
      }
      setStatus("Clipboard blocked. The message is in the text box, select and copy it.");
    }
  });
}
