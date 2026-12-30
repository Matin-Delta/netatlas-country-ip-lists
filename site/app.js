'use strict';

const filters = document.querySelector('#filters');
const search = document.querySelector('#search');
const family = document.querySelector('#family');
const format = document.querySelector('#format');
const status = document.querySelector('#status');
const table = document.querySelector('#country-table');
const empty = document.querySelector('#empty');

function normalize(value) {
  return value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
}

const countries = Array.from(table.tBodies[0].rows, row => {
  const { code, name } = row.dataset;
  return {
    row, code, name,
    searchText: normalize(code + ' ' + name),
    downloads: row.querySelector('.downloads'),
  };
});

function updateResults() {
  const query = normalize(search.value.trim());
  let visible = 0;
  for (const { row, searchText } of countries) {
    row.hidden = !searchText.includes(query);
    if (!row.hidden) visible++;
  }

  table.hidden = visible === 0;
  empty.hidden = visible !== 0;
  if (visible === 0) {
    status.textContent = 'No matching regions';
    return;
  }

  const count = visible === 1 ? '1 region' : visible + ' regions';
  const selection = format.value === 'json'
    ? format.selectedOptions[0].text
    : family.selectedOptions[0].text + ' · ' + format.selectedOptions[0].text;
  status.textContent = count + ' · ' + selection;
}

function downloadFiles(addressFamily, extension) {
  if (extension === 'json') return ['country.json'];
  if (addressFamily !== 'both') return [addressFamily + '.' + extension];
  if (extension === 'rsc') return ['list.rsc'];
  return ['ipv4.' + extension, 'ipv6.' + extension];
}

function updateDownloads() {
  family.disabled = format.value === 'json';
  const files = downloadFiles(family.value, format.value);
  for (const { code, name, downloads } of countries) {
    const links = files.map(file => {
      const link = document.createElement('a');
      link.className = 'download';
      link.href = 'countries/' + code + '/' + file;
      link.download = code + '-' + file;
      link.setAttribute('aria-label', 'Download ' + file + ' for ' + name);
      const arrow = document.createElement('span');
      arrow.setAttribute('aria-hidden', 'true');
      arrow.textContent = '↓';
      link.append(arrow, ' ' + file);
      return link;
    });
    downloads.replaceChildren(...links);
  }
  updateResults();
}

search.addEventListener('input', updateResults);
family.addEventListener('change', updateDownloads);
format.addEventListener('change', updateDownloads);
document.querySelector('#clear-search').addEventListener('click', () => {
  search.value = '';
  search.focus();
  updateResults();
});

updateDownloads();
filters.hidden = false;
