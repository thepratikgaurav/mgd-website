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

  const galleryGrid = document.querySelector(".gallery-grid");
  const galleryStatus = document.querySelector("[data-gallery-status]");
  const filterButtons = document.querySelectorAll("[data-filter]");
  const galleryCategories = {
    education: { label: "Education", slug: "education", placeholder: "Education photo" },
    environment: { label: "Environment", slug: "environment", placeholder: "Environment photo" },
    "community events": { label: "Community Events", slug: "community", placeholder: "Community photo" }
  };

  if (galleryGrid) {
    const applyGalleryFilter = () => {
      const activeFilter = document.querySelector("[data-filter].is-active")?.dataset.filter || "all";
      galleryGrid.querySelectorAll(".gallery-item").forEach((item) => {
        item.hidden = activeFilter !== "all" && item.dataset.category !== activeFilter;
      });
    };

    filterButtons.forEach((button) => {
      button.addEventListener("click", () => {
        filterButtons.forEach((filterButton) => {
          const isActive = filterButton === button;
          filterButton.classList.toggle("is-active", isActive);
          filterButton.setAttribute("aria-pressed", String(isActive));
        });
        applyGalleryFilter();
      });
    });

    const lightbox = document.querySelector(".lightbox");
    const lightboxTitle = lightbox?.querySelector(".lightbox-title");
    const lightboxDescription = lightbox?.querySelector(".lightbox-description");
    const lightboxVisual = lightbox?.querySelector(".lightbox-visual");
    const closeButton = lightbox?.querySelector(".lightbox-close");

    galleryGrid.addEventListener("click", (event) => {
      if (!(event.target instanceof Element) || !(lightbox instanceof HTMLDialogElement)) return;
      const item = event.target.closest(".gallery-item");
      if (!item) return;

      const image = item.querySelector("img");
      if (lightboxTitle) lightboxTitle.textContent = item.dataset.title || "Gallery photo";
      if (lightboxDescription) lightboxDescription.textContent = item.dataset.description || "";
      if (lightboxVisual) {
        lightboxVisual.replaceChildren();
        if (image && !image.hidden && !image.getAttribute("src")?.endsWith("gallery-placeholder.svg")) {
          const preview = document.createElement("img");
          preview.src = image.currentSrc || image.src;
          preview.alt = image.alt;
          preview.addEventListener("error", () => {
            const fallback = document.createElement("span");
            fallback.textContent = "Approved photo will appear here";
            lightboxVisual.replaceChildren(fallback);
          }, { once: true });
          lightboxVisual.append(preview);
        } else {
          const fallback = document.createElement("span");
          fallback.textContent = "Approved photo will appear here";
          lightboxVisual.append(fallback);
        }
      }
      lightbox.showModal();
    });

    closeButton?.addEventListener("click", () => {
      if (lightbox instanceof HTMLDialogElement) lightbox.close();
    });
    lightbox?.addEventListener("click", (event) => {
      if (event.target === lightbox && lightbox instanceof HTMLDialogElement) lightbox.close();
    });

    const renderPhoto = (photo) => {
      if (!photo || typeof photo !== "object" || Array.isArray(photo)) {
        throw new Error("Each gallery photo must be an object.");
      }
      if (typeof photo.title !== "string" || !photo.title.trim()
        || typeof photo.description !== "string"
        || typeof photo.date !== "string"
        || typeof photo.image !== "string" || !photo.image.trim()) {
        throw new Error("Each gallery photo needs a title, description, date, and image path.");
      }

      const categoryKey = typeof photo.category === "string" ? photo.category.trim().toLowerCase() : "";
      const category = galleryCategories[categoryKey];
      if (!category) throw new Error(`Unknown gallery category: ${photo.category}.`);

      const item = document.createElement("button");
      item.type = "button";
      item.className = `gallery-item gallery-tone-${category.slug}`;
      item.dataset.category = category.slug;
      item.dataset.title = photo.title;
      item.dataset.description = photo.description;
      item.setAttribute("aria-label", `Preview: ${photo.title}`);

      const imageArea = document.createElement("span");
      imageArea.className = "gallery-image";
      const image = document.createElement("img");
      image.src = photo.image;
      image.alt = photo.title;
      image.loading = "lazy";
      const placeholderCopy = document.createElement("span");
      placeholderCopy.className = "placeholder-copy";
      placeholderCopy.append(document.createTextNode(category.placeholder));
      const placeholderNote = document.createElement("small");
      placeholderNote.textContent = "Upload approved photo";
      placeholderCopy.append(placeholderNote);
      if (photo.image.endsWith("gallery-placeholder.svg")) imageArea.classList.add("is-placeholder");
      image.addEventListener("error", () => {
        image.hidden = true;
        imageArea.classList.add("is-placeholder");
      });
      imageArea.append(image, placeholderCopy);

      const caption = document.createElement("span");
      caption.className = "gallery-caption";
      const captionCopy = document.createElement("span");
      const title = document.createElement("strong");
      title.textContent = photo.title;
      const description = document.createElement("span");
      description.className = "gallery-description";
      description.textContent = photo.description;
      captionCopy.append(title, description);
      const meta = document.createElement("span");
      meta.className = "gallery-meta";
      const badge = document.createElement("span");
      badge.className = "gallery-category-badge";
      badge.textContent = category.label;
      meta.append(badge);
      if (photo.date) {
        const date = document.createElement("small");
        date.className = "gallery-date";
        date.textContent = photo.date;
        meta.append(date);
      }
      const openIcon = document.createElement("span");
      openIcon.className = "gallery-open";
      openIcon.setAttribute("aria-hidden", "true");
      openIcon.textContent = "↗";
      meta.append(openIcon);
      caption.append(captionCopy, meta);
      item.append(imageArea, caption);
      return item;
    };

    if (window.location.protocol === "file:") {
      if (galleryStatus) {
        galleryStatus.hidden = false;
        galleryStatus.textContent = "Gallery photos load when the site is served over HTTP or HTTPS.";
      }
    } else {
      fetch("data/gallery.json")
        .then((response) => {
          if (!response.ok) throw new Error(`Gallery photos returned ${response.status}.`);
          return response.json();
        })
        .then((gallery) => {
          if (!gallery || !Array.isArray(gallery.photos)) {
            throw new Error('Gallery data must contain a "photos" list.');
          }
          const cards = gallery.photos.map(renderPhoto);
          galleryGrid.replaceChildren(...cards);
          applyGalleryFilter();
          if (!cards.length && galleryStatus) {
            galleryStatus.hidden = false;
            galleryStatus.textContent = "No gallery photos have been added yet.";
          }
        })
        .catch((error) => {
          if (galleryStatus) {
            galleryStatus.hidden = false;
            galleryStatus.textContent = "Gallery photos could not be loaded. Please try again later.";
          }
          console.error("Unable to load gallery photos.", error);
        });
    }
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
