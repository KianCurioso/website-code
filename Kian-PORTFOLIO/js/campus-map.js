"use strict";

document.querySelectorAll(".campus-map").forEach((campusMapElement) => {
  const mapElement = campusMapElement.querySelector(".campus-map__canvas");
  const statusElement = campusMapElement.querySelector(".campus-map__status");
  if (!mapElement || !statusElement) return;

  if (!window.L) {
    statusElement.classList.add("campus-map__error");
    statusElement.textContent = "The map library could not be loaded.";
    return;
  }

  const map = window.L.map(mapElement).setView([8.35975, 124.86867], 16);

  window.L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "&copy; OpenStreetMap"
  }).addTo(map);

  async function loadLocations() {
    try {
      const response = await fetch(campusMapElement.dataset.locations);
      if (!response.ok) throw new Error("Unable to load campus locations.");

      const locations = await response.json();
      if (!Array.isArray(locations)) {
        throw new Error("Campus locations data has an invalid format.");
      }

      const validLocations = locations.filter((location) =>
        location &&
        typeof location.name === "string" &&
        typeof location.title === "string" &&
        Number.isFinite(location.lat) &&
        Number.isFinite(location.lng)
      );
      if (validLocations.length !== locations.length) {
        throw new Error("Some campus locations contain invalid data.");
      }
      if (!validLocations.length) {
        throw new Error("No valid campus locations were found.");
      }

      validLocations.forEach((location) => {
        const coordinates = [location.lat, location.lng];
        const marker = window.L.marker(coordinates).addTo(map);
        const popup = document.createElement("div");
        const popupName = document.createElement("strong");
        popupName.textContent = location.name;
        popup.appendChild(popupName);

        if (typeof location.img === "string") {
          const imageUrl = new URL(location.img, window.location.href);
          if (imageUrl.protocol === "https:" || imageUrl.protocol === "http:") {
            const image = document.createElement("img");
            image.className = "location-popup__image";
            image.src = imageUrl.href;
            image.alt = location.title || location.name;
            popup.appendChild(image);
          }
        }

        marker.bindPopup(popup);
      });

      const bounds = window.L.latLngBounds(
        validLocations.map((location) => [location.lat, location.lng])
      );
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 18 });
      statusElement.hidden = true;

      window.requestAnimationFrame(() => map.invalidateSize());
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to load campus locations.";
      statusElement.classList.add("campus-map__error");
      statusElement.textContent = message;
    }
  }

  loadLocations();
});
