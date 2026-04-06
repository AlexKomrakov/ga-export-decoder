const UI = (() => {
  function renderAccounts(accounts) {
    const resultsSection = document.getElementById('results');
    const summaryEl = document.getElementById('summary');
    const tableBody = document.getElementById('accounts-body');

    tableBody.innerHTML = '';
    summaryEl.textContent = `Found ${accounts.length} account${accounts.length !== 1 ? 's' : ''}`;

    accounts.forEach((a, i) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${i + 1}</td>
        <td>${escapeHtml(a.issuer || '—')}</td>
        <td>${escapeHtml(a.name)}</td>
        <td><span class="badge badge-${a.type}">${a.type.toUpperCase()}</span></td>
        <td>
          <span class="secret-masked" data-secret="${escapeHtml(a.secret)}" title="Click to reveal">
            ${'*'.repeat(8)}
          </span>
        </td>
        <td>${a.digits}</td>
        <td>${a.algorithm}</td>
      `;
      tableBody.appendChild(tr);
    });

    // Click to reveal secrets
    tableBody.querySelectorAll('.secret-masked').forEach(el => {
      el.addEventListener('click', () => {
        if (el.classList.contains('revealed')) {
          el.textContent = '*'.repeat(8);
          el.classList.remove('revealed');
        } else {
          el.textContent = el.dataset.secret;
          el.classList.add('revealed');
        }
      });
    });

    resultsSection.classList.remove('hidden');
  }

  function showQRCodes(accounts, uris) {
    const container = document.getElementById('qr-codes');
    container.innerHTML = '';

    uris.forEach((uri, i) => {
      const wrapper = document.createElement('div');
      wrapper.className = 'qr-item';

      const label = document.createElement('div');
      label.className = 'qr-label';
      label.textContent = accounts[i].issuer
        ? `${accounts[i].issuer} (${accounts[i].name})`
        : accounts[i].name;
      wrapper.appendChild(label);

      const qrDiv = document.createElement('div');
      qrDiv.className = 'qr-image';
      wrapper.appendChild(qrDiv);

      container.appendChild(wrapper);

      new QRCode(qrDiv, {
        text: uri,
        width: 180,
        height: 180,
        colorDark: '#ffffff',
        colorLight: '#1a1a2e',
        correctLevel: QRCode.CorrectLevel.M,
      });
    });

    container.classList.remove('hidden');
    container.scrollIntoView({ behavior: 'smooth' });
  }

  function hideQRCodes() {
    document.getElementById('qr-codes').classList.add('hidden');
  }

  function showNotification(message, type) {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('visible'));
    setTimeout(() => {
      toast.classList.remove('visible');
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

  function showError(message) {
    showNotification(message, 'error');
  }

  function showSuccess(message) {
    showNotification(message, 'success');
  }

  function resetState() {
    document.getElementById('results').classList.add('hidden');
    document.getElementById('qr-codes').classList.add('hidden');
    document.getElementById('qr-codes').innerHTML = '';
    document.getElementById('accounts-body').innerHTML = '';
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  return { renderAccounts, showQRCodes, hideQRCodes, showError, showSuccess, resetState };
})();
