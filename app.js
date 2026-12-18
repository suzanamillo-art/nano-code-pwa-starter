(() => {
  const config = window.NANO_CODE_CONFIG;
  if (!config) throw new Error("Missing NANO_CODE_CONFIG in config.js");

  const root = document.documentElement;
  const theme = config.theme || {};
  const variables = {
    "--accent": theme.accent,
    "--accent-soft": theme.accentSoft,
    "--surface": theme.surface,
    "--background": theme.background,
    "--text": theme.text,
    "--muted": theme.muted
  };
  Object.entries(variables).forEach(([property, value]) => {
    if (value) root.style.setProperty(property, value);
  });

  document.documentElement.lang = config.language || "en";
  document.title = config.business.name;
  document.querySelector('meta[name="theme-color"]').content = theme.accent || "#6d3df5";

  const setText = (id, value) => {
    const element = document.getElementById(id);
    if (element) element.textContent = value || "";
  };
  setText("brand-name", config.business.name);
  setText("eyebrow", config.business.eyebrow);
  setText("hero-title", config.business.title);
  setText("hero-copy", config.business.description);
  setText("footer-copy", config.business.footer);
  document.getElementById("website-link").href = config.business.website;

  const createLink = (label, href, className = "") => {
    const link = document.createElement("a");
    link.textContent = label;
    link.href = href;
    link.className = className;
    if (href.startsWith("http")) {
      link.target = "_blank";
      link.rel = "noreferrer";
    }
    return link;
  };

  const createCardContent = (card) => {
    const content = document.createElement("div");
    content.className = "card-content";
    const body = document.createElement("p");
    body.textContent = card.body;
    content.appendChild(body);

    if (card.points?.length) {
      const list = document.createElement("ul");
      card.points.forEach((point) => {
        const item = document.createElement("li");
        item.textContent = point;
        list.appendChild(item);
      });
      content.appendChild(list);
    }

    if (card.type === "contact" && card.contact) {
      const actions = document.createElement("div");
      actions.className = "contact-actions";
      actions.append(
        createLink(card.contact.phone, "tel:" + card.contact.phone.replace(/\s/g, ""), "contact-pill"),
        createLink(card.contact.email, "mailto:" + card.contact.email, "contact-pill"),
        createLink(card.contact.address, card.contact.map, "contact-pill")
      );
      content.appendChild(actions);
      if (card.socials?.length) {
        const socials = document.createElement("div");
        socials.className = "socials";
        card.socials.forEach(({ label, url }) => socials.appendChild(createLink(label, url)));
        content.appendChild(socials);
      }
    }
    return content;
  };

  const stack = document.getElementById("card-stack");
  config.cards.forEach((card, index) => {
    const article = document.createElement("article");
    article.className = "info-card";
    article.style.setProperty("--card-index", index);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "card-trigger";
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-controls", "panel-" + card.id);

    const number = document.createElement("span");
    number.className = "card-number";
    number.textContent = card.number;
    const heading = document.createElement("span");
    heading.className = "card-heading";
    const title = document.createElement("strong");
    title.textContent = card.title;
    const summary = document.createElement("small");
    summary.textContent = card.summary;
    heading.append(title, summary);
    const icon = document.createElement("span");
    icon.className = "card-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = "+";
    button.append(number, heading, icon);

    const panel = document.createElement("div");
    panel.id = "panel-" + card.id;
    panel.className = "card-panel";
    panel.hidden = true;
    panel.appendChild(createCardContent(card));

    button.addEventListener("click", () => {
      const expanded = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", String(!expanded));
      panel.hidden = expanded;
      article.classList.toggle("is-open", !expanded);
      icon.textContent = expanded ? "+" : "−";
    });
    article.append(button, panel);
    stack.appendChild(article);
  });

  let deferredPrompt;
  const dialog = document.getElementById("install-dialog");
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredPrompt = event;
  });
  document.getElementById("install-button").addEventListener("click", async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      deferredPrompt = null;
      return;
    }
    const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
    setText("install-instructions", isIOS
      ? "In Safari, tap Share and choose Add to Home Screen."
      : "Open your browser menu and choose Install app or Add to Home screen.");
    dialog.showModal();
  });
  document.getElementById("dialog-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js"));
  }
})();
