document.addEventListener('DOMContentLoaded', () => {
  const dropZone = document.getElementById('drop-zone');
  const fileInput = document.getElementById('file-input');
  const exportButtons = document.getElementById('export-buttons');
  let currentAccounts = [];

  // Drop zone click
  dropZone.addEventListener('click', () => fileInput.click());

  // Drag and drop
  dropZone.addEventListener('dragover', e => {
    e.preventDefault();
    dropZone.classList.add('drag-over');
  });

  dropZone.addEventListener('dragleave', e => {
    e.preventDefault();
    dropZone.classList.remove('drag-over');
  });

  dropZone.addEventListener('drop', e => {
    e.preventDefault();
    dropZone.classList.remove('drag-over');
    if (e.dataTransfer.files.length) {
      processFiles(e.dataTransfer.files);
    }
  });

  // File input
  fileInput.addEventListener('change', () => {
    if (fileInput.files.length) {
      processFiles(fileInput.files);
      fileInput.value = '';
    }
  });

  // Export buttons
  document.getElementById('btn-copy-uris').addEventListener('click', () => {
    if (!currentAccounts.length) return;
    const uris = Exporters.toOtpauthURIs(currentAccounts);
    navigator.clipboard.writeText(uris.join('\n')).then(
      () => UI.showSuccess('URIs copied to clipboard'),
      () => UI.showError('Failed to copy to clipboard')
    );
  });

  document.getElementById('btn-show-qr').addEventListener('click', () => {
    if (!currentAccounts.length) return;
    const qrContainer = document.getElementById('qr-codes');
    if (!qrContainer.classList.contains('hidden')) {
      UI.hideQRCodes();
      return;
    }
    const uris = Exporters.toOtpauthURIs(currentAccounts);
    UI.showQRCodes(currentAccounts, uris);
  });

  document.getElementById('btn-aegis').addEventListener('click', () => {
    if (!currentAccounts.length) return;
    Exporters.downloadFile(Exporters.toAegisJSON(currentAccounts), 'aegis-export.json', 'application/json');
  });

  document.getElementById('btn-raivo').addEventListener('click', () => {
    if (!currentAccounts.length) return;
    Exporters.downloadFile(Exporters.toRaivoJSON(currentAccounts), 'raivo-export.json', 'application/json');
  });

  document.getElementById('btn-andotp').addEventListener('click', () => {
    if (!currentAccounts.length) return;
    Exporters.downloadFile(Exporters.toAndOTPJSON(currentAccounts), 'andotp-export.json', 'application/json');
  });

  document.getElementById('btn-text').addEventListener('click', () => {
    if (!currentAccounts.length) return;
    Exporters.downloadFile(Exporters.toPlainText(currentAccounts), 'accounts-export.txt', 'text/plain');
  });

  async function processFiles(fileList) {
    UI.resetState();
    currentAccounts = [];

    const files = Array.from(fileList).filter(f => f.type.startsWith('image/'));
    if (files.length === 0) {
      UI.showError('Please upload image files.');
      return;
    }

    dropZone.classList.add('processing');
    const statusEl = dropZone.querySelector('.drop-status');
    statusEl.textContent = 'Processing...';

    const batches = [];

    for (const file of files) {
      try {
        const img = await loadImage(file);
        const url = Decoder.decodeQRFromImage(img);
        const bytes = Decoder.parseMigrationUrl(url);
        const result = Decoder.decodeMigrationPayload(bytes);
        batches.push(result);
      } catch (err) {
        UI.showError(`${file.name}: ${err.message}`);
      }
    }

    // Merge accounts from all batches, sorted by batch index
    batches.sort((a, b) => a.batchIndex - b.batchIndex);
    for (const batch of batches) {
      currentAccounts.push(...batch.accounts);
    }

    dropZone.classList.remove('processing');
    statusEl.textContent = '';

    if (currentAccounts.length > 0) {
      UI.renderAccounts(currentAccounts);
      UI.showSuccess(`Decoded ${currentAccounts.length} account${currentAccounts.length !== 1 ? 's' : ''}`);
    } else if (batches.length === 0) {
      // Errors were already shown per-file
    } else {
      UI.showError('No accounts found in the QR code(s).');
    }
  }

  function loadImage(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error('Failed to load image'));
        img.src = reader.result;
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });
  }
});
