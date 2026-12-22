// Search page: sends the search to /api/search and shows the results in the table
const form = document.querySelector('#search-form');
const input = document.querySelector('#query');
const button = form.querySelector('button');
const statusMessage = document.querySelector('#status');
const table = document.querySelector('#results');
const tableBody = table.querySelector('tbody');

const showStatus = (message) => {
  statusMessage.textContent = message;
};

// textContent, not innerHTML: names come from GLEIF and must never run as HTML
const addRow = (result) => {
  const row = tableBody.insertRow();
  const values = [result.legalName, result.lei, result.country, result.registrationStatus, result.nextRenewalDate];
  for (const value of values) {
    row.insertCell().textContent = value ?? 'Not provided';
  }
};

// e.g. "6 results." or "Showing the first 20 of 57 results."
const describeCount = (shown, total) => {
  if (total > shown) {
    return `Showing the first ${shown} of ${total} results.`;
  }
  return total === 1 ? '1 result.' : `${total} results.`;
};

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const query = input.value.trim();

  showStatus('Searching…');
  table.hidden = true;
  tableBody.replaceChildren();
  // Stop double submits while a search is running
  button.disabled = true;

  try {
    const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
    const body = await response.json();

    if (!response.ok) {
      showStatus(body.error ?? 'Something went wrong. Please try again.');
      return;
    }
    if (body.results.length === 0) {
      showStatus(`No results for "${query}".`);
      return;
    }

    body.results.forEach(addRow);
    table.hidden = false;
    showStatus(describeCount(body.results.length, body.total));
  } catch {
    showStatus('Could not reach the server. Please try again.');
  } finally {
    button.disabled = false;
  }
});
