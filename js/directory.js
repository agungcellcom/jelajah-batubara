(function () {
  var root = document.querySelector("[data-directory]");
  if (!root) return;

  var search = root.querySelector("[data-search]");
  var kecamatan = root.querySelector("[data-kecamatan]");
  var chips = Array.prototype.slice.call(root.querySelectorAll("[data-group-filter]"));
  var cards = Array.prototype.slice.call(root.querySelectorAll("[data-place-card]"));
  var count = root.querySelector("[data-result-count]");
  var empty = root.querySelector("[data-empty]");
  var mapNote = root.querySelector("[data-map-note]");
  var mapEl = root.querySelector("[data-directory-map]");
  var state = { group: "semua", q: "", kecamatan: "" };
  var places = [];
  var mapApi = null;

  function norm(value) {
    return String(value || "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
  }

  function matches(place) {
    if (state.group !== "semua" && place.group !== state.group) return false;
    if (state.kecamatan && place.kecamatanSlug !== state.kecamatan) return false;
    if (!state.q) return true;
    var hay = norm([place.name, place.category, place.groupLabel, place.kecamatan, place.desa, place.address, place.specialties].join(" "));
    return hay.indexOf(state.q) !== -1;
  }

  function apply() {
    var visible = 0;
    var shown = [];
    cards.forEach(function (card) {
      var place = places.find(function (item) { return item.slug === card.getAttribute("data-slug"); });
      var ok = place ? matches(place) : false;
      card.hidden = !ok;
      if (ok) {
        visible += 1;
        shown.push(place);
      }
    });
    if (count) count.textContent = visible + " tempat";
    if (empty) empty.hidden = visible !== 0;
    if (mapNote) {
      var mapped = shown.filter(function (place) { return place.lat != null && place.lng != null; }).length;
      mapNote.textContent = "Penanda hanya untuk tempat yang koordinatnya tercatat. " + mapped + " dari " + visible + " tempat pada hasil ini punya titik peta.";
    }
    if (mapApi) mapApi.render(shown);
  }

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      state.group = chip.getAttribute("data-group-filter");
      chips.forEach(function (other) {
        other.setAttribute("aria-pressed", other === chip ? "true" : "false");
      });
      apply();
    });
  });
  if (search) search.addEventListener("input", function () {
    state.q = norm(search.value.trim());
    apply();
  });
  if (kecamatan) kecamatan.addEventListener("change", function () {
    state.kecamatan = kecamatan.value;
    apply();
  });

  var params = new URLSearchParams(location.search);
  var initialGroup = params.get("kategori");
  if (initialGroup && chips.some(function (chip) { return chip.getAttribute("data-group-filter") === initialGroup; })) {
    state.group = initialGroup;
    chips.forEach(function (chip) {
      chip.setAttribute("aria-pressed", chip.getAttribute("data-group-filter") === initialGroup ? "true" : "false");
    });
  }

  fetch("/jelajah-batubara/data/tempat.json").then(function (res) { return res.json(); }).then(function (data) {
    places = data;
    if (mapEl && window.JelajahMap) mapApi = window.JelajahMap.mount(mapEl, places);
    apply();
  });
})();
