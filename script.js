// ---------- Feature 1: light / dark mode ----------
const root = document.documentElement;
const themeButton = document.getElementById("dark-mode-toggle");

function readSetting(key) {
  try { return localStorage.getItem(key); } catch (e) { return null; }
}
function saveSetting(key, value) {
  try { localStorage.setItem(key, value); } catch (e) { /* storage blocked: the theme still changes for this visit */ }
}

function applyTheme(theme) {
  root.setAttribute("data-theme", theme);
  if (themeButton) {
    themeButton.textContent = theme === "dark" ? "Light mode" : "Dark mode";
    themeButton.setAttribute("aria-pressed", String(theme === "dark"));
  }
}

const deviceDark = window.matchMedia("(prefers-color-scheme: dark)");
applyTheme(readSetting("calissi-theme") || (deviceDark.matches ? "dark" : "light"));

if (themeButton) {
  themeButton.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    saveSetting("calissi-theme", next);
  });
}

// ---------- Features 2 and 3: contact form checking, then sending to the owner on WhatsApp ----------
const OWNER_WHATSAPP = "233200019055"; // the owner's WhatsApp number: country code, no plus sign, no spaces

const form = document.getElementById("contact-form");

if (form) {
  form.setAttribute("novalidate", ""); // we show our own messages instead of the browser's

  const rules = {
    name: (v) => (v.trim().length >= 2 ? "" : "Enter your name (at least 2 characters)."),
    email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "" : "Enter a valid email, like name@example.com."),
    phone: (v) => (/^\+?[0-9\s-]{9,}$/.test(v.trim()) && v.replace(/\D/g, "").length >= 9 ? "" : "Enter a phone number we can reply to, like 0500000000 or +233500000000."),
    message: (v) => (v.trim().length >= 10 ? "" : "Write a message of at least 10 characters."),
  };

  const fields = ["name", "email", "phone", "message"].map((id) => document.getElementById(id));

  function check(field) {
    const problem = rules[field.id](field.value);
    document.getElementById(field.id + "-error").textContent = problem;
    field.classList.toggle("invalid", problem !== "");
    field.classList.toggle("valid", problem === "");
    field.setAttribute("aria-invalid", String(problem !== ""));
    return problem === "";
  }

  fields.forEach((field) => {
    field.addEventListener("input", () => check(field));
    field.addEventListener("blur", () => check(field));
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const status = document.getElementById("form-status");
    status.textContent = "";

    let allGood = true;
    fields.forEach((field) => { if (!check(field)) allGood = false; });
    if (!allGood) {
      form.querySelector(".invalid").focus();
      return;
    }

    const topicSelect = document.getElementById("interest");
    const phone = document.getElementById("phone").value.trim();
    const lines = [
      "Hello Calissi Mall,",
      "My name is " + document.getElementById("name").value.trim() + ".",
      "Email: " + document.getElementById("email").value.trim(),
    ];
    lines.push("Phone: " + phone);
    lines.push("About: " + topicSelect.options[topicSelect.selectedIndex].text, "", document.getElementById("message").value.trim());

    const url = "https://wa.me/" + OWNER_WHATSAPP + "?text=" + encodeURIComponent(lines.join("\n"));
    window.open(url, "_blank", "noopener");

    // Always show a link too, in case the browser blocked the new tab
    const link = document.createElement("a");
    link.href = url; link.target = "_blank"; link.rel = "noopener";
    link.textContent = "Open WhatsApp";
    status.append("WhatsApp is opening with your message. Press Send there to deliver it. If nothing opened: ", link, ".");

    form.reset();
    fields.forEach((field) => {
      field.classList.remove("valid", "invalid");
      field.removeAttribute("aria-invalid");
    });
  });
}
