// Runs before the first paint, so the page never flashes the wrong colours.
(function () {
  var look = null;
  try {
    look = localStorage.getItem('bloggerha-look');
  } catch (e) {
    /* storage is off: follow the device */
  }
  if (look !== 'light' && look !== 'dark') look = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  document.documentElement.dataset.theme = look;
})();
