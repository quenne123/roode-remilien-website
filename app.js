/* ===========================================================
   PERSONNALISATION RAPIDE — Modifier seulement ces valeurs.
   Laisser une URL vide tant que le compte n'est pas confirmé.
   =========================================================== */
const SITE = {
  election: "2027-07-18T00:00:00-04:00", // 18 juillet 2027, heure d'Haïti
  email: "",            // Adresse officielle, ex. contact@exemple.ht
  
  payments: {
    zelle: "",     // Email ou numéro Zelle
    moncash: "+509 3143-5429",   // Numéro MonCash
    natcash: "+509 4372-2400"    // Numéro NatCash
  },

  facebook: "https://www.facebook.com/voicilhomme37/",         // URL complète de la page Facebook
  instagram: "https://www.instagram.com/roodelepatriote/",        // URL complète de la page Instagram
  linkedin: "https://www.linkedin.com/in/roode-remilien-7897951b4/",         // URL complète du compte LinkedIn de la CAMPAGNE
  documents: {
    pdf: "documents/plan-strategique-2027-2037.pdf",
    docx: "documents/plan-strategique-2027-2037.docx"
  }
};

// Mise à jour automatique de l'année dans les quatre pieds de page.
document.querySelectorAll("[data-year]").forEach(el => {
  el.textContent = new Date().getFullYear();
});

// Menu du téléphone.
const toggle = document.querySelector(".menu-toggle");
const menu = document.querySelector(".main-nav");
if (toggle && menu) {
  toggle.addEventListener("click", () => {
    const open = menu.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  menu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
    menu.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
  }));
}

// Réseaux sociaux. Aucun lien vide ne mène vers une page inexistante.
document.querySelectorAll("[data-social]").forEach(link => {
  const url = SITE[link.dataset.social];
  if (url && /^https:\/\//i.test(url)) {
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  } else {
    link.classList.add("is-unavailable");
    link.setAttribute("aria-disabled", "true");
    link.title += " — lien officiel à compléter";
  }
});

// Logo SOLÈY : montrer le soleil temporaire tant que le vrai logo n'est pas ajouté.
const logoSoley = document.querySelector(".party-logo-wrap img");
if (logoSoley) {
  const loaded = () => logoSoley.parentElement.classList.add("is-loaded");
  const missing = () => { logoSoley.hidden = true; };
  logoSoley.addEventListener("load", loaded);
  logoSoley.addEventListener("error", missing);
  if (logoSoley.complete) (logoSoley.naturalWidth > 0 ? loaded : missing)();
}

// Afficher automatiquement les photos dès qu'elles sont ajoutées au dossier assets/.
document.querySelectorAll(".media-frame img").forEach(img => {
  const show = () => img.parentElement.classList.add("is-loaded");
  const missing = () => { img.hidden = true; };
  img.addEventListener("load", show);
  img.addEventListener("error", missing);
  if (img.complete) (img.naturalWidth > 0 ? show : missing)();
});

// Compte à rebours (page d'accueil uniquement).
const clock = document.querySelector('[data-clock="days"]');
if (clock) {
  const electionDate = new Date(SITE.election);
  const label = document.querySelector("[data-election-label]");
  label.textContent = electionDate.toLocaleDateString("fr-FR", {
    day: "numeric", month: "long", year: "numeric", timeZone: "America/Port-au-Prince"
  });
  function updateCountdown() {
    const secondsRemaining = Math.max(0, Math.floor((electionDate - new Date()) / 1000));
    const values = {
      days: Math.floor(secondsRemaining / 86400),
      hours: Math.floor(secondsRemaining / 3600) % 24,
      minutes: Math.floor(secondsRemaining / 60) % 60,
      seconds: secondsRemaining % 60
    };
    Object.entries(values).forEach(([key, value]) => {
      document.querySelector(`[data-clock="${key}"]`).textContent = String(value).padStart(2, "0");
    });
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);
}

// Page Agenda : activer les téléchargements UNIQUEMENT quand les fichiers existent.
// Fonctionne avec VS Code Live Server et sur un hébergement web classique.
document.querySelectorAll("[data-document]").forEach(async link => {
  const type = link.dataset.document;
  const file = SITE.documents[type];
  try {
    const response = await fetch(file, { method: "HEAD" });
    if (!response.ok) return;
    link.href = file;
    link.setAttribute("download", "");
    link.classList.remove("is-unavailable");
    link.removeAttribute("aria-disabled");
    const status = document.querySelector(`[data-document-status="${type}"]`);
    if (status) status.textContent = "Document disponible";
  } catch (_) {
    // Absent ou fichier local sans serveur : laisser le bouton désactivé.
  }
});

// Page Soutenir : préparer un e-mail. Aucune donnée n'est envoyée sans action de l'utilisateur.
const volunteerForm = document.getElementById("volunteer-form");
if (volunteerForm) {
  const feedback = document.getElementById("form-feedback");
  const contactLink = document.querySelector("[data-contact-link]");
  const contactText = document.getElementById("official-contact");
  if (SITE.email) {
    contactText.textContent = SITE.email;
    contactLink.href = `mailto:${SITE.email}`;
    contactLink.hidden = false;
  }
  volunteerForm.addEventListener("submit", event => {
    event.preventDefault();
    if (!volunteerForm.reportValidity()) return;
    if (!SITE.email) {
      feedback.textContent = "L'adresse e-mail officielle doit d'abord être renseignée dans app.js.";
      return;
    }
    const data = new FormData(volunteerForm);
    const body = [
      `Nom : ${data.get("nom")}`,
      `Commune : ${data.get("commune")}`,
      `Section / localité : ${data.get("localite") || "Non précisée"}`,
      `Contact : ${data.get("contact")}`,
      `Message : ${data.get("message") || "Aucun"}`
    ].join("\n");
    const subject = encodeURIComponent("Participation / proposition pour la campagne");
    window.location.href = `mailto:${SITE.email}?subject=${subject}&body=${encodeURIComponent(body)}`;
    feedback.textContent = "Votre messagerie va s’ouvrir. Confirmez l'envoi dans votre application.";
  });
}
