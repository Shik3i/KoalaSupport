const year = document.querySelector("[data-current-year]");
if (year) year.textContent = String(new Date().getFullYear());

const feedbackEmail = document.body.dataset.feedbackEmail || "";
for (const target of document.querySelectorAll("[data-feedback-address]")) {
  target.textContent = feedbackEmail;
  if (target.tagName === "A") target.href = `mailto:${feedbackEmail}`;
}

// Optional monthly total: hidden until data-monthly-cost is filled in.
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

  for (const radio of form.querySelectorAll('input[type="radio"]')) {
    radio.addEventListener("change", () => {
      if (word) word.textContent = `${radio.value} / 5 — ${ratingWords[radio.value]}`;
    });
  }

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
      setStatus("Clipboard blocked. Select the text by hand.");
    }
  });
}

// Reveal sections on scroll (skipped when the user prefers no motion).
const sections = document.querySelectorAll(".reveal");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (!reduceMotion && "IntersectionObserver" in window) {
  document.documentElement.dataset.reveal = "on";
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        }
      }
    },
    { rootMargin: "0px 0px -10% 0px", threshold: 0 },
  );
  for (const section of sections) observer.observe(section);
  // Anything already on screen when the page loads shows straight away.
  for (const section of sections) {
    if (section.getBoundingClientRect().top < window.innerHeight * 0.9) section.classList.add("is-in");
  }
} else {
  for (const section of sections) section.classList.add("is-in");
}
