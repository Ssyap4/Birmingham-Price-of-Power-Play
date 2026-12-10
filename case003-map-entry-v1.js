/* The third investigation belongs to the existing Jewellery Quarter pin. */
(() => {
  "use strict";
  const map = document.getElementById("districts");
  const pin = map.querySelector('.map-pin[data-district="jewellery"]');
  const launch = document.getElementById("launchThirdCase");
  const locked = map.querySelector(".district-locked");
  const label = map.querySelector(".district-case-label");
  const fragment = "#district-jewellery";

  function refresh() {
    const selected = pin.classList.contains("selected");
    launch.hidden = !selected;
    if (selected) {
      locked.hidden = true;
      label.textContent = "ДЕЛО №003 · ДОСТУПНО";
    }
  }

  function openDistrict() {
    if (location.hash !== fragment) return;
    document.getElementById("districtsCard").click();
    pin.click();
    launch.focus({preventScroll: true});
  }

  launch.addEventListener("click", () => {
    // Restore the district even when browser Back reloads the document.
    history.replaceState(history.state, "", fragment);
    location.assign("preview/case003/index.html?from=map");
  });
  document.getElementById("districtsCard").addEventListener("click", refresh);
  map.addEventListener("click", event => {
    if (event.target.closest(".map-pin")) refresh();
  });
  document.addEventListener("click", event => {
    const link = event.target.closest('a[href="#district-jewellery"]');
    if (!link || link.closest("[hidden]") || location.hash !== fragment ||
        event.defaultPrevented || event.button !== 0 || event.metaKey ||
        event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openDistrict();
  });
  window.addEventListener("hashchange", openDistrict);
  refresh();
  openDistrict();
})();
