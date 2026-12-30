(function () {
  var toggle = document.querySelector("[data-nav-toggle]");
  var nav = document.querySelector("[data-nav]");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  var form = document.querySelector("[data-daftar-form]");
  if (form) {
    var params = new URLSearchParams(location.search);
    var place = params.get("tempat");
    var link = form.querySelector("[data-wa-link]");
    var base = "https://wa.me/6281377108644";
    var message = place
      ? "Halo AGUNG CELLCOM, saya ingin melaporkan perubahan atau memperbarui data untuk " + place + " di Jelajah Batu Bara."
      : "Halo AGUNG CELLCOM, saya ingin mendaftarkan atau memperbarui usaha di Jelajah Batu Bara.";
    if (link) link.href = base + "?text=" + encodeURIComponent(message);
    var note = form.querySelector("[data-place-note]");
    if (note && place) {
      note.hidden = false;
      note.textContent = "Pesan WhatsApp akan menyebut: " + place;
    }
  }
})();
