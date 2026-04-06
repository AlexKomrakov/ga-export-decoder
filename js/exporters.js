const Exporters = (() => {
  function uuid() {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return crypto.randomUUID();
    }
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
      const r = Math.random() * 16 | 0;
      return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
    });
  }

  function toOtpauthURI(account) {
    const type = account.type;
    const label = account.issuer
      ? `${encodeURIComponent(account.issuer)}:${encodeURIComponent(account.name)}`
      : encodeURIComponent(account.name);
    const params = new URLSearchParams();
    params.set('secret', account.secret);
    if (account.issuer) params.set('issuer', account.issuer);
    params.set('algorithm', account.algorithm);
    params.set('digits', String(account.digits));
    if (type === 'hotp') {
      params.set('counter', String(account.counter));
    } else {
      params.set('period', String(account.period));
    }
    return `otpauth://${type}/${label}?${params.toString()}`;
  }

  function toOtpauthURIs(accounts) {
    return accounts.map(toOtpauthURI);
  }

  function toAegisJSON(accounts) {
    const entries = accounts.map(a => {
      const info = {
        secret: a.secret,
        algo: a.algorithm,
        digits: a.digits,
      };
      if (a.type === 'hotp') {
        info.counter = a.counter;
      } else {
        info.period = a.period;
      }
      return {
        type: a.type,
        uuid: uuid(),
        name: a.name,
        issuer: a.issuer,
        note: '',
        favorite: false,
        icon: null,
        icon_mime: null,
        icon_hash: null,
        groups: [],
        info,
      };
    });

    return JSON.stringify({
      version: 1,
      header: { slots: null, params: null },
      db: { version: 3, entries, groups: [] },
    }, null, 2);
  }

  function toRaivoJSON(accounts) {
    return JSON.stringify(accounts.map(a => ({
      issuer: a.issuer,
      account: a.name,
      secret: a.secret,
      algorithm: a.algorithm,
      digits: a.digits,
      kind: a.type.toUpperCase(),
      timer: a.period,
      counter: a.counter,
      pinned: false,
      iconType: 'default',
      iconValue: 'default',
    })), null, 2);
  }

  function toAndOTPJSON(accounts) {
    return JSON.stringify(accounts.map(a => {
      const entry = {
        secret: a.secret,
        issuer: a.issuer,
        label: a.issuer ? `${a.issuer}: ${a.name}` : a.name,
        digits: a.digits,
        type: a.type.toUpperCase(),
        algorithm: a.algorithm,
        thumbnail: 'Default',
        last_used: Math.floor(Date.now() / 1000),
        used_frequency: 0,
        tags: [],
      };
      if (a.type === 'hotp') {
        entry.counter = a.counter;
      } else {
        entry.period = a.period;
      }
      return entry;
    }), null, 2);
  }

  function toPlainText(accounts) {
    return accounts.map(a =>
      `Issuer: ${a.issuer || '(none)'}\n` +
      `Name: ${a.name}\n` +
      `Secret: ${a.secret}\n` +
      `Type: ${a.type.toUpperCase()}\n` +
      `Digits: ${a.digits}\n` +
      `Algorithm: ${a.algorithm}\n` +
      (a.type === 'hotp' ? `Counter: ${a.counter}\n` : `Period: ${a.period}s\n`)
    ).join('---\n');
  }

  function downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  return {
    toOtpauthURI,
    toOtpauthURIs,
    toAegisJSON,
    toRaivoJSON,
    toAndOTPJSON,
    toPlainText,
    downloadFile,
  };
})();
