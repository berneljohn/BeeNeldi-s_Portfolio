/* =========================================================================
   BEE NELDI PORTFOLIO — CONTACT FORM & IMAGE LIGHTBOX
   -------------------------------------------------------------------------
   WHERE THIS FILE IS USED:
   • index.html    -> Contact form submission (EmailJS + SweetAlert2 popups)
   • project1.html -> Click-to-zoom lightbox image viewer (and project2/3/4...)
   • allprojects.html does NOT load this file.

   HOW TO CUSTOMIZE:
   • Search "EDIT HERE" for EmailJS keys, contact fallback, and timings.
   • Search "DO NOT CHANGE" for IDs/classes tied directly to your HTML files.
   ========================================================================= */

// Internal state — DO NOT CHANGE
let isSending = false;
let lastSuccessfulSubmissionTime = 0;

// EDIT HERE: Wait time between successful form submissions (30 seconds).
const SUBMISSION_COOLDOWN = 30 * 1000;

// EDIT HERE: Replace with Bee Neldi's real EmailJS Service ID & Template ID
// (and set EMAILJS_PUBLIC_KEY in index.html <head>!).
const EMAILJS_SERVICE_ID = "YOUR_SERVICE_ID";
const EMAILJS_TEMPLATE_ID = "YOUR_TEMPLATE_ID";

// EDIT HERE: Fallback contact details displayed if EmailJS isn't configured or fails
const CONTACT_EMAIL = "neld@gmail.com";
const CONTACT_PHONE = "123456789";

/* -------------------------------------------------------------------------
   POPUP HELPER (SweetAlert2, styled to match Light Concrete & Steel theme)
   ------------------------------------------------------------------------- */
function showFormMessage(options) {
  if (window.Swal && typeof window.Swal.fire === "function") {
    const isDark = document.documentElement.classList.contains("dark");
    window.Swal.fire({
      confirmButtonColor: "#B46927",
      background: isDark ? "#151D26" : "#F4F5F7",
      color: isDark ? "#E6EBF0" : "#1A232E",
      customClass: {
        popup: "rounded-[2px] border border-slate-400",
        confirmButton:
          "rounded-[2px] font-mono uppercase tracking-wider text-xs px-5 py-2.5",
      },
      ...options,
    });
    return;
  }
  window.alert(options.text || options.title || "Please try again.");
}

/* -------------------------------------------------------------------------
   CONTACT FORM SUBMISSION HANDLER (wired to onsubmit="sendMail(event)")
   ------------------------------------------------------------------------- */
async function sendMail(event) {
  event.preventDefault();

  // DO NOT CHANGE ID: must match <form id="contact-form"> in index.html
  const form = document.getElementById("contact-form");
  if (!form || isSending) return;

  // Run built-in browser validation first
  if (!form.reportValidity()) return;

  // Enforce submission cooldown to avoid double-clicks / spam
  const nowMs = Date.now();
  const remainingMs =
    SUBMISSION_COOLDOWN - (nowMs - lastSuccessfulSubmissionTime);
  if (lastSuccessfulSubmissionTime && remainingMs > 0) {
    showFormMessage({
      icon: "warning",
      title: "Please wait",
      text: `Please wait ${Math.ceil(remainingMs / 1000)} seconds before sending another inquiry.`,
    });
    return;
  }

  // Honeypot anti-spam check: silently ignore bots filling hidden #website field
  // DO NOT CHANGE ID: must match <input id="website"> in index.html
  const honeypot = document.getElementById("website");
  if (honeypot && honeypot.value.trim() !== "") return;

  // DO NOT CHANGE IDs: must match input/select/textarea IDs in index.html
  const nameField = document.getElementById("fname");
  const emailField = document.getElementById("femail");
  const subjectField = document.getElementById("fsubject");
  const messageField = document.getElementById("fmessage");
  const customSubjectField = document.getElementById("customSubject");
  const button = form.querySelector('button[type="submit"]');

  if (!nameField || !emailField || !subjectField || !messageField || !button) {
    showFormMessage({
      icon: "error",
      title: "Form unavailable",
      text: `Some contact form fields are missing. Please contact Bee Neldi directly at ${CONTACT_EMAIL} or ${CONTACT_PHONE}.`,
    });
    return;
  }

  const name = nameField.value.trim();
  const email = emailField.value.trim();
  let subject = subjectField.value.trim();
  const message = messageField.value.trim();

  // EDIT HERE: Minimum name length (default: 2 characters)
  if (name.length < 2) {
    showFormMessage({
      icon: "warning",
      title: "Invalid name",
      text: "Please enter your full name.",
    });
    nameField.focus();
    return;
  }

  // Email format check
  const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[A-Za-z]{2,}$/;
  if (!emailPattern.test(email)) {
    showFormMessage({
      icon: "warning",
      title: "Invalid email address",
      text: "Please enter a valid email address.",
    });
    emailField.focus();
    return;
  }

  // DO NOT CHANGE "Other": must match <option value="Other"> in index.html
  if (subject === "Other") {
    subject = customSubjectField ? customSubjectField.value.trim() : "";
    if (subject.length < 2) {
      showFormMessage({
        icon: "warning",
        title: "Custom subject required",
        text: "Please specify your project type or subject.",
      });
      if (customSubjectField) customSubjectField.focus();
      return;
    }
  }

  if (subject.length < 2) {
    showFormMessage({
      icon: "warning",
      title: "Subject required",
      text: "Please select a project type or subject.",
    });
    subjectField.focus();
    return;
  }

  // EDIT HERE: Minimum message length (default: 10 characters)
  if (message.length < 10) {
    showFormMessage({
      icon: "warning",
      title: "More detail needed",
      text: "Please share a brief description of your project (at least 10 characters).",
    });
    messageField.focus();
    return;
  }

  // Check if EmailJS is loaded and configured with real keys
  const isConfigured =
    window.emailjs &&
    typeof window.emailjs.send === "function" &&
    EMAILJS_SERVICE_ID !== "YOUR_SERVICE_ID" &&
    EMAILJS_TEMPLATE_ID !== "YOUR_TEMPLATE_ID";

  if (!isConfigured) {
    showFormMessage({
      icon: "info",
      title: "Contact form setup pending",
      text: `Please reach Bee Neldi directly at ${CONTACT_EMAIL} or ${CONTACT_PHONE} while EmailJS keys are being configured.`,
    });
    return;
  }

  // Template variables — match {{name}}, {{email}}, {{subject}}, {{message}}, {{date}}, {{time}} in EmailJS template
  // EDIT HERE: Update locale (e.g., "en-GB" or "en-US") if preferred
  const now = new Date();
  const params = {
    name,
    email,
    subject,
    message,
    date: now.toLocaleDateString("en-GB", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }),
    time: now.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }),
  };

  isSending = true;
  button.disabled = true;
  const originalButtonText = button.textContent;
  button.textContent = "Sending...";

  if (window.Swal && typeof window.Swal.fire === "function") {
    const isDark = document.documentElement.classList.contains("dark");
    window.Swal.fire({
      title: "Sending inquiry...",
      text: "Please wait while your message is delivered.",
      background: isDark ? "#151D26" : "#F4F5F7",
      color: isDark ? "#E6EBF0" : "#1A232E",
      allowOutsideClick: false,
      allowEscapeKey: false,
      didOpen: () => window.Swal.showLoading(),
    });
  }

  try {
    await window.emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, params);
    lastSuccessfulSubmissionTime = Date.now();
    if (window.Swal) window.Swal.close();
    // EDIT HERE: Customize confirmation message & auto-close timer (ms)
    showFormMessage({
      icon: "success",
      title: "Inquiry sent",
      text: "Thank you for reaching out. Bee Neldi will reply as soon as possible.",
      timer: 2600,
      showConfirmButton: false,
    });
    form.reset();
    if (typeof toggleCustomSubject === "function") toggleCustomSubject();
    if (typeof updateSubjectColor === "function")
      updateSubjectColor(subjectField);
  } catch (error) {
    console.error("EmailJS submission failed:", error);
    if (window.Swal) window.Swal.close();
    showFormMessage({
      icon: "error",
      title: "Message not sent",
      text: `Something went wrong. Please try again or reach out directly at ${CONTACT_EMAIL} or ${CONTACT_PHONE}.`,
    });
  } finally {
    isSending = false;
    button.disabled = false;
    button.textContent = originalButtonText || "Send Inquiry →";
  }
}

/* -------------------------------------------------------------------------
   SHOW / HIDE CUSTOM SUBJECT INPUT (called by onchange on #fsubject)
   ------------------------------------------------------------------------- */
function toggleCustomSubject() {
  // DO NOT CHANGE IDs or "Other" check unless also updated in index.html
  const subject = document.getElementById("fsubject");
  const custom = document.getElementById("customSubject");
  if (!subject || !custom) return;

  const shouldShow = subject.value === "Other";
  custom.style.display = shouldShow ? "block" : "none";
  custom.required = shouldShow;
  if (!shouldShow) custom.value = "";
}

/* -------------------------------------------------------------------------
   SWITCH DROPDOWN TEXT COLOR (muted placeholder -> crisp white once chosen)
   ------------------------------------------------------------------------- */
function updateSubjectColor(select) {
  if (!select) return;
  select.classList.toggle("text-slate-400", select.value === "");
  select.classList.toggle("text-white", select.value !== "");
}

/* -------------------------------------------------------------------------
   IMAGE LIGHTBOX POPUP (used on project1.html, project2.html, project3.html...)
   DO NOT CHANGE IDs/classes: #lightbox, #lightboxImage, #lightboxClose, .image-trigger
   ------------------------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
  const lightbox = document.getElementById("lightbox");
  const lightboxImage = document.getElementById("lightboxImage");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const closeButton =
    document.getElementById("lightboxClose") ||
    document.querySelector(".lightbox-close");
  if (!lightbox || !lightboxImage || !closeButton) return;

  let lastTrigger = null;

  const openLightbox = (trigger) => {
    const image = trigger.querySelector("img");
    if (!image) return;
    lastTrigger = trigger;
    const src = image.currentSrc || image.src;
    const alt = image.alt || "Expanded project drawing or photograph";
    lightboxImage.src = src;
    lightboxImage.alt = alt;
    if (lightboxCaption) {
      lightboxCaption.textContent = trigger.dataset.alt || alt;
    }
    lightbox.classList.add("active");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    closeButton.focus();
  };

  document.querySelectorAll(".image-trigger").forEach((trigger) => {
    trigger.addEventListener("click", (event) => {
      event.preventDefault();
      openLightbox(trigger);
    });
  });

  const closeLightbox = () => {
    lightbox.classList.remove("active");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    lightboxImage.removeAttribute("src");
    if (lightboxCaption) lightboxCaption.textContent = "";
    if (lastTrigger && typeof lastTrigger.focus === "function") {
      lastTrigger.focus();
    }
  };

  // Close on X button, dark backdrop click, or Escape key
  closeButton.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && lightbox.classList.contains("active")) {
      closeLightbox();
    }
  });
});
