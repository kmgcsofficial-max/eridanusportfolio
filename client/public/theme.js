try {
  if (localStorage.getItem('eridanus-theme') === 'dark') {
    document.documentElement.dataset.theme = 'dark';
  }
} catch (error) {
  console.warn('Unable to restore the saved theme.', error);
}
