(function () {
  var COLORS = {
    kuliner: "#c4512c",
    bengkel: "#1f5f8b",
    fasilitas: "#0f6e62",
    wisata: "#2f7d3a"
  };

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function markerIcon(group) {
    var color = COLORS[group] || "#0f5c66";
    return L.divIcon({
      className: "place-marker",
      html: '<span style="display:block;width:16px;height:16px;border-radius:50%;background:' + color + ';border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.35)"></span>',
      iconSize: [16, 16],
      iconAnchor: [8, 8],
      popupAnchor: [0, -8]
    });
  }

  window.JelajahMap = {
    mount: function (el, places, options) {
      if (!el || !window.L) return null;
      options = options || {};
      var map = L.map(el, { scrollWheelZoom: false });
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      }).addTo(map);

      var layer = L.layerGroup().addTo(map);
      var bounds = [];

      function render(list) {
        layer.clearLayers();
        bounds = [];
        list.forEach(function (place) {
          if (place.lat == null || place.lng == null) return;
          var marker = L.marker([place.lat, place.lng], { icon: markerIcon(place.group), title: place.name });
          var badge = place.unverified ? '<br><small>Belum diverifikasi</small>' : "";
          marker.bindPopup(
            "<strong>" + escapeHtml(place.name) + "</strong><br>" +
            escapeHtml(place.groupLabel) + " · " + escapeHtml(place.kecamatan) +
            badge +
            '<br><a href="' + escapeHtml(place.url) + '">Lihat detail</a>'
          );
          marker.addTo(layer);
          bounds.push([place.lat, place.lng]);
        });
        if (bounds.length === 1) map.setView(bounds[0], 15);
        else if (bounds.length > 1) map.fitBounds(bounds, { padding: [24, 24] });
        else map.setView([3.22, 99.45], 10);
      }

      render(places || []);
      setTimeout(function () { map.invalidateSize(); }, 50);
      return { map: map, render: render };
    }
  };

  document.querySelectorAll("[data-map]").forEach(function (el) {
    var src = el.getAttribute("data-map-src");
    if (!src) return;
    fetch(src).then(function (res) { return res.json(); }).then(function (places) {
      window.JelajahMap.mount(el, places);
    }).catch(function () {
      el.innerHTML = "<p class='map-note'>Peta tidak dapat dimuat.</p>";
    });
  });
})();
