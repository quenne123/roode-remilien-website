
/* ===========================================================
   ROODE REMILIEN — JAVASCRIPT DU SITE OFFICIEL
   Accueil | À propos | Agenda | Soutenir
   =========================================================== */


/* ========== 1. CONFIGURATION DU SITE ========== */

const SITE = {
  election: "2027-07-18T00:00:00-04:00",

  // Adresse e-mail officielle
  email: "remilienroode@gmail.com",

  // Moyens de paiement
  payments: {
    zelle: "", // Ajouter votre numéro ou e-mail Zelle
    moncash: "+509 3143-5429",
    natcash: "+509 4372-2400"
  },

  // Réseaux sociaux
  facebook: "https://www.facebook.com/voicilhomme37/",
  instagram: "https://www.instagram.com/roodelepatriote/",
  linkedin: "https://www.linkedin.com/in/roode-remilien-7897951b4/",

  // Documents du plan stratégique
  documents: {
    pdf: "documents/plan-strategique-2027-2037.pdf",
    docx: "documents/plan-strategique-2027-2037.docx"
  }
};


/* ========== 2. ANNÉE AUTOMATIQUE ========== */

document.querySelectorAll("[data-year]").forEach(el => {
  el.textContent = new Date().getFullYear();
});


/* ========== 3. MENU MOBILE ========== */

const toggle = document.querySelector(".menu-toggle");
const menu = document.querySelector(".main-nav");

if (toggle && menu) {

  toggle.addEventListener("click", () => {
    const open = menu.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
  });

  menu.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      menu.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });

}


/* ========== 4. RÉSEAUX SOCIAUX ========== */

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


/* ========== 5. LOGO SOLÈY ========== */

const logoSoley = document.querySelector(".party-logo-wrap img");

if (logoSoley) {

  const loaded = () => {
    logoSoley.parentElement.classList.add("is-loaded");
  };

  const missing = () => {
    logoSoley.hidden = true;
  };

  logoSoley.addEventListener("load", loaded);
  logoSoley.addEventListener("error", missing);

  if (logoSoley.complete) {
    if (logoSoley.naturalWidth > 0) {
      loaded();
    } else {
      missing();
    }
  }

}


/* ========== 6. PHOTOS DU SITE ========== */

document.querySelectorAll(".media-frame img").forEach(img => {

  const show = () => {
    img.parentElement.classList.add("is-loaded");
  };

  const missing = () => {
    img.hidden = true;
  };

  img.addEventListener("load", show);
  img.addEventListener("error", missing);

  if (img.complete) {
    if (img.naturalWidth > 0) {
      show();
    } else {
      missing();
    }
  }

});


/* ========== 7. COMPTE À REBOURS ========== */

const clock = document.querySelector('[data-clock="days"]');

if (clock) {

  const electionDate = new Date(SITE.election);
  const label = document.querySelector("[data-election-label]");

  if (label) {
    label.textContent = electionDate.toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "America/Port-au-Prince"
    });
  }

  function updateCountdown() {

    const secondsRemaining = Math.max(
      0,
      Math.floor((electionDate - new Date()) / 1000)
    );

    const values = {
      days: Math.floor(secondsRemaining / 86400),
      hours: Math.floor(secondsRemaining / 3600) % 24,
      minutes: Math.floor(secondsRemaining / 60) % 60,
      seconds: secondsRemaining % 60
    };

    Object.entries(values).forEach(([key, value]) => {

      const element = document.querySelector(
        `[data-clock="${key}"]`
      );

      if (element) {
        element.textContent = String(value).padStart(2, "0");
      }

    });
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

}


/* ========== 8. DOCUMENTS DE L'AGENDA ========== */

document.querySelectorAll("[data-document]").forEach(async link => {

  const type = link.dataset.document;
  const file = SITE.documents[type];

  if (!file) return;

  try {

    const response = await fetch(file, { method: "HEAD" });

    if (!response.ok) return;

    link.href = file;
    link.setAttribute("download", "");
    link.classList.remove("is-unavailable");
    link.removeAttribute("aria-disabled");

    const status = document.querySelector(
      `[data-document-status="${type}"]`
    );

    if (status) {
      status.textContent = "Document disponible";
    }

  } catch (error) {
    // Document absent ou serveur indisponible.
  }

});


/* ========== 9. SOUTENIR : PAIEMENTS ET CONFIDENTIALITÉ ========== */

function initDonationPage() {

  // Ce formulaire existe uniquement dans soutenir.html
  const form = document.getElementById("donation-form");

  if (!form) return;

  const paymentName = document.getElementById("payment-name");
  const paymentAccount = document.getElementById("payment-account");
  const copyButton = document.getElementById("copy-number");
  const feedback = document.getElementById("donation-feedback");

  const displayNames = {
    zelle: "Zelle",
    moncash: "MonCash",
    natcash: "NatCash"
  };

  if (!paymentName || !paymentAccount || !copyButton || !feedback) {
    console.error("Certains éléments de soutenir.html sont manquants.");
    return;
  }


  /* ----- Paiement sélectionné ----- */

  function currentMethod() {

    const selected = form.querySelector(
      'input[name="payment"]:checked'
    );

    return selected ? selected.value : "zelle";

  }


  /* ----- Numéro associé au paiement ----- */

  function accountForCurrentMethod() {

    const method = currentMethod();

    return String(SITE.payments[method] || "").trim();

  }


  /* ----- Actualisation de l'affichage ----- */

  function refreshPayment() {

    const method = currentMethod();
    const account = accountForCurrentMethod();

    paymentName.textContent = displayNames[method] || method;

    if (account) {

      paymentAccount.textContent = account;
      copyButton.disabled = false;

    } else {

      paymentAccount.textContent = "Coordonnées à ajouter";
      copyButton.disabled = true;

    }

    feedback.textContent = "";

  }


  /* ----- Changement Zelle / MonCash / NatCash ----- */

  form.querySelectorAll('input[name="payment"]').forEach(input => {

    input.addEventListener("change", refreshPayment);

  });

  // Affiche le bon compte dès le chargement.
  refreshPayment();


  /* ----- Copier les coordonnées ----- */

  copyButton.addEventListener("click", async () => {

    const account = accountForCurrentMethod();

    if (!account) return;

    try {

      await navigator.clipboard.writeText(account);

      feedback.textContent = "Coordonnées copiées.";

    } catch (error) {

      feedback.textContent =
        "Veuillez sélectionner et copier les coordonnées affichées.";

    }

  });


  /* ----- Confirmation de contribution ----- */

  form.addEventListener("submit", event => {

    event.preventDefault();

    if (!form.reportValidity()) return;

    const method = currentMethod();
    const account = accountForCurrentMethod();

    if (!SITE.email || !account) {

      feedback.textContent =
        "Adresse e-mail ou coordonnées de paiement manquantes.";

      return;

    }

    const data = new FormData(form);

    const privacy =
      data.get("privacy") === "public" ? "Oui" : "Non";

    const message = [
      "Confirmation de contribution",
      "",
      "Nom et prénom : " + data.get("donorName"),
      "Moyen de paiement : " + displayNames[method],
      "Montant : " + data.get("amount"),
      "Référence du transfert : " + data.get("reference"),
      "Autorisation de publication du nom : " + privacy
    ].join("\n");

    const subject = encodeURIComponent(
      "Confirmation de contribution — Roode REMILIEN"
    );

    const body = encodeURIComponent(message);

    window.location.href =
      `mailto:${SITE.email}?subject=${subject}&body=${body}`;

    feedback.textContent =
      "Votre messagerie va s'ouvrir. Confirmez l'envoi du message.";

  });

}


/* ========== 10. INITIALISATION DU FORMULAIRE ========== */

if (document.readyState === "loading") {

  document.addEventListener("DOMContentLoaded", initDonationPage);

} else {

  initDonationPage();

}
