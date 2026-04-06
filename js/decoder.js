const Decoder = (() => {
  const PROTO_SCHEMA = `
    syntax = "proto3";
    message MigrationPayload {
      enum Algorithm {
        ALGO_INVALID = 0;
        ALGO_SHA1 = 1;
        ALGO_SHA256 = 2;
        ALGO_SHA512 = 3;
        ALGO_MD5 = 4;
      }
      enum DigitCount {
        DIGIT_COUNT_UNSPECIFIED = 0;
        DIGIT_COUNT_SIX = 1;
        DIGIT_COUNT_EIGHT = 2;
      }
      enum OtpType {
        OTP_TYPE_UNSPECIFIED = 0;
        OTP_HOTP = 1;
        OTP_TOTP = 2;
      }
      message OtpParameters {
        bytes secret = 1;
        string name = 2;
        string issuer = 3;
        Algorithm algorithm = 4;
        DigitCount digits = 5;
        OtpType type = 6;
        int64 counter = 7;
      }
      repeated OtpParameters otp_parameters = 1;
      int32 version = 2;
      int32 batch_size = 3;
      int32 batch_index = 4;
      int32 batch_id = 5;
    }
  `;

  const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

  let cachedRoot = null;

  function getProtoRoot() {
    if (!cachedRoot) {
      cachedRoot = protobuf.parse(PROTO_SCHEMA).root;
    }
    return cachedRoot;
  }

  function base32encode(buffer) {
    const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
    let bits = 0;
    let value = 0;
    let output = '';

    for (let i = 0; i < bytes.length; i++) {
      value = (value << 8) | bytes[i];
      bits += 8;
      while (bits >= 5) {
        output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
        bits -= 5;
      }
    }

    if (bits > 0) {
      output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
    }

    return output;
  }

  function mapAlgorithm(algo) {
    switch (algo) {
      case 2: return 'SHA256';
      case 3: return 'SHA512';
      case 4: return 'MD5';
      default: return 'SHA1';
    }
  }

  function mapDigits(digits) {
    return digits === 2 ? 8 : 6;
  }

  function decodeQRFromImage(img) {
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth || img.width;
    canvas.height = img.naturalHeight || img.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0);
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const code = jsQR(imageData.data, canvas.width, canvas.height);
    if (!code) {
      throw new Error('No QR code found in the image. Make sure the image contains a clear Google Authenticator export QR code.');
    }
    return code.data;
  }

  function parseMigrationUrl(url) {
    if (!url.startsWith('otpauth-migration://')) {
      throw new Error('Not a Google Authenticator export QR code. Expected otpauth-migration:// URL.');
    }
    const urlObj = new URL(url);
    const data = urlObj.searchParams.get('data');
    if (!data) {
      throw new Error('No data parameter found in migration URL.');
    }
    const binaryString = atob(data);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  }

  function decodeMigrationPayload(bytes) {
    const root = getProtoRoot();
    const MigrationPayload = root.lookupType('MigrationPayload');
    const payload = MigrationPayload.decode(bytes);

    return {
      accounts: (payload.otpParameters || []).map(otp => {
        let issuer = otp.issuer || '';
        let name = otp.name || '';

        // Parse issuer from name if empty
        if (!issuer && name.includes(':')) {
          const parts = name.split(':');
          issuer = parts[0].trim();
          name = parts.slice(1).join(':').trim();
        }

        return {
          secret: base32encode(otp.secret),
          name,
          issuer,
          algorithm: mapAlgorithm(otp.algorithm),
          digits: mapDigits(otp.digits),
          type: otp.type === 1 ? 'hotp' : 'totp',
          counter: Number(otp.counter) || 0,
          period: 30,
        };
      }),
      batchSize: payload.batchSize || 1,
      batchIndex: payload.batchIndex || 0,
      batchId: payload.batchId || 0,
    };
  }

  return { decodeQRFromImage, parseMigrationUrl, decodeMigrationPayload, base32encode };
})();
