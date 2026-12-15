(() => {
  const menuButton = document.querySelector(".menu-toggle");
  const navigation = document.querySelector(".primary-nav");

  if (menuButton && navigation) {
    menuButton.addEventListener("click", () => {
      const isExpanded = menuButton.getAttribute("aria-expanded") === "true";
      menuButton.setAttribute("aria-expanded", String(!isExpanded));
      navigation.classList.toggle("is-open", !isExpanded);
    });

    navigation.addEventListener("click", (event) => {
      if (event.target instanceof HTMLAnchorElement) {
        menuButton.setAttribute("aria-expanded", "false");
        navigation.classList.remove("is-open");
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
        menuButton.setAttribute("aria-expanded", "false");
        navigation.classList.remove("is-open");
        menuButton.focus();
      }
    });
  }

  document.querySelectorAll("[data-current-year]").forEach((element) => {
    element.textContent = String(new Date().getFullYear());
  });

  const activityGrid = document.querySelector("[data-activity-updates]");
  const activityStatus = document.querySelector("[data-activity-status]");
  if (activityGrid && window.location.protocol !== "file:") {
    fetch("content/activities.json")
      .then((response) => {
        if (!response.ok) throw new Error(`Activity updates returned ${response.status}.`);
        return response.json();
      })
      .then((activities) => {
        if (!Array.isArray(activities)) throw new Error("Activity updates must be a JSON list.");
        if (!activities.length) return;

        const cards = activities.slice(0, 3).map((activity) => {
          const category = ["education", "environment", "community"].includes(activity.category)
            ? activity.category
            : "community";
          const card = document.createElement("a");
          card.className = `field-card field-${category}`;
          card.href = "gallery.html";
          const imageArea = document.createElement("span");
          imageArea.className = "field-placeholder";
          if (activity.photos?.[0]) {
            const image = document.createElement("img");
            image.src = activity.photos[0];
            image.alt = activity.photo_alt || "";
            image.loading = "lazy";
            imageArea.append(image);
          }
          const title = document.createElement("span");
          title.textContent = "Activity update";
          const summary = document.createElement("small");
          summary.textContent = activity.date || category;
          imageArea.append(title, summary);
          const caption = document.createElement("span");
          caption.className = "field-card-title";
          const captionText = document.createElement("span");
          const captionTitle = document.createElement("strong");
          captionTitle.textContent = activity.title || "Community activity";
          captionText.append(captionTitle);
          if (activity.summary) {
            const captionSummary = document.createElement("small");
            captionSummary.textContent = activity.summary;
            captionText.append(captionSummary);
          }
          const arrow = document.createElement("b");
          arrow.setAttribute("aria-hidden", "true");
          arrow.textContent = "↗";
          caption.append(captionText, arrow);
          card.append(imageArea, caption);
          return card;
        });
        activityGrid.replaceChildren(...cards);
      })
      .catch((error) => {
        if (activityStatus) {
          activityStatus.hidden = false;
          activityStatus.textContent = "Activity updates could not be loaded. Please try again later.";
        }
        console.error("Unable to load activity updates.", error);
      });
  }

  const filterButtons = document.querySelectorAll("[data-filter]");
  const galleryItems = document.querySelectorAll(".gallery-item[data-category]");
  document.querySelectorAll(".gallery-image img").forEach((image) => {
    const galleryImage = image.parentElement;
    if (image.getAttribute("src")?.endsWith("gallery-placeholder.svg")) {
      galleryImage?.classList.add("is-placeholder");
    }
    image.addEventListener("error", () => {
      image.hidden = true;
      galleryImage?.classList.add("is-placeholder");
    });
  });

  if (filterButtons.length && galleryItems.length) {
    filterButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const category = button.dataset.filter;
        filterButtons.forEach((filterButton) => {
          const isActive = filterButton === button;
          filterButton.classList.toggle("is-active", isActive);
          filterButton.setAttribute("aria-pressed", String(isActive));
        });
        galleryItems.forEach((item) => {
          item.hidden = category !== "all" && item.dataset.category !== category;
        });
      });
    });
  }

  const lightbox = document.querySelector(".lightbox");
  if (lightbox instanceof HTMLDialogElement) {
    const lightboxTitle = lightbox.querySelector(".lightbox-title");
    const lightboxVisual = lightbox.querySelector(".lightbox-visual");
    const closeButton = lightbox.querySelector(".lightbox-close");

    galleryItems.forEach((item) => {
      item.addEventListener("click", () => {
        const image = item.querySelector("img");
        const title = item.dataset.title || "Gallery photo";
        if (lightboxTitle) lightboxTitle.textContent = title;
        if (lightboxVisual) {
          lightboxVisual.replaceChildren();
          if (image && image.getAttribute("src") !== "assets/images/gallery-placeholder.svg" && !image.hidden && image.complete && image.naturalWidth > 0) {
            const preview = document.createElement("img");
            preview.src = image.currentSrc || image.src;
            preview.alt = image.alt;
            lightboxVisual.append(preview);
          } else {
            const fallback = document.createElement("span");
            fallback.textContent = "Approved photo will appear here";
            lightboxVisual.append(fallback);
          }
        }
        lightbox.showModal();
      });
    });

    closeButton?.addEventListener("click", () => lightbox.close());
    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) lightbox.close();
    });
  }

  const form = document.querySelector("[data-web3forms-form]");
  if (form instanceof HTMLFormElement) {
    const status = form.querySelector(".form-status");
    const submitButton = form.querySelector('button[type="submit"]');
    const submitLabel = submitButton?.querySelector("[data-submit-label]");
    const subjectInput = form.querySelector('input[name="subject"]');
    const interestInput = form.querySelector('[name="interest_area"]');
    const subjectBase = "New Inquiry — Mata Ganeshi Devi Educational & Social Welfare Trust";
    const updateSubject = () => {
      if (subjectInput instanceof HTMLInputElement) {
        const interest = interestInput instanceof HTMLSelectElement ? interestInput.value : "";
        subjectInput.value = interest ? `${subjectBase} — ${interest}` : subjectBase;
      }
    };
    const showFallback = (message) => {
      if (!status) return;
      status.replaceChildren(document.createTextNode(`${message} WhatsApp: `));
      const whatsappLink = document.createElement("a");
      whatsappLink.href = "https://wa.me/919507890788";
      whatsappLink.target = "_blank";
      whatsappLink.rel = "noopener noreferrer";
      whatsappLink.textContent = "+91 95078 90788";
      const emailLink = document.createElement("a");
      emailLink.href = "mailto:mgdedutrust@gmil.com";
      emailLink.textContent = "mgdedutrust@gmil.com";
      status.append(whatsappLink, document.createTextNode(" or email "), emailLink, document.createTextNode("."));
      status.classList.add("is-error");
    };

    interestInput?.addEventListener("change", updateSubject);
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const accessKey = form.querySelector('input[name="access_key"]')?.value.trim();
      if (!accessKey) {
        showFallback("The inquiry form is not configured yet.");
        return;
      }

      if (submitButton) submitButton.disabled = true;
      if (submitLabel) submitLabel.textContent = "Sending...";
      updateSubject();
      if (status) {
        status.textContent = "Sending your inquiry…";
        status.classList.remove("is-error", "is-success");
      }

      try {
        const response = await fetch(form.action, {
          method: "POST",
          body: new FormData(form),
          headers: { Accept: "application/json" }
        });
        const result = await response.json();
        if (!response.ok || !result.success) {
          throw new Error(result.message || "The inquiry could not be sent.");
        }
        form.reset();
        if (status) {
          status.textContent = "Thank you. Your inquiry has been sent.";
          status.classList.add("is-success");
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : "The inquiry could not be sent.";
        showFallback(`${message} Please try again.`);
      } finally {
        if (submitButton) submitButton.disabled = false;
        if (submitLabel) submitLabel.textContent = "Send inquiry";
      }
    });
  }
})();
