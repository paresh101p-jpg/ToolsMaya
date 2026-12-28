(() => {
  const frame = document.getElementById('adminFrame');
  const buttons = document.querySelectorAll('.tabs button[data-url]');
  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      buttons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      frame.src = btn.dataset.url;
    });
  });
})();
