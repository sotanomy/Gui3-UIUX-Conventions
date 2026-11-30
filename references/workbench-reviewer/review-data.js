async function loadReviewData(filename) {
  const embedded = document.getElementById('data-' + filename);
  if (embedded) return JSON.parse(embedded.textContent);
  const response = await fetch(filename);
  if (!response.ok) throw new Error(filename + ' could not be loaded (' + response.status + ').');
  return response.json();
}
