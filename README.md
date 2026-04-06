# Google Authenticator Export Decoder

**[Use the tool online](https://alexkomrakov.github.io/ga-export-decoder/)**

A client-side web app that decodes Google Authenticator export QR codes and converts your 2FA accounts to formats compatible with other authenticator apps.

## Why this exists

Google Authenticator's "Export accounts" feature generates QR codes in a proprietary protobuf format that no other app can read directly. If you're switching to a different authenticator app (Aegis, Raivo, andOTP, etc.), there's no built-in way to migrate your accounts — you'd have to re-enroll every single one manually.

This tool solves that. Upload a screenshot of your Google Authenticator export QR code and instantly get your accounts in any format you need.

## Features

- **Upload or drag-and-drop** QR code screenshots from Google Authenticator's export
- **Supports batch exports** — upload multiple images when your export spans several QR codes
- **Export to multiple formats:**
  - Individual `otpauth://` URIs (copy to clipboard)
  - Individual QR codes (scan with any authenticator app)
  - [Aegis Authenticator](https://getaegis.app/) JSON
  - [Raivo OTP](https://raivo-otp.com/) JSON
  - [andOTP](https://github.com/andOTP/andOTP) JSON
  - Plain text (issuer, account, secret)
- **100% client-side** — your secrets never leave your browser, nothing is sent to any server

## How to use

1. Open Google Authenticator on your phone
2. Go to **Settings → Export accounts** and select the accounts you want to migrate
3. Take a screenshot of the QR code(s) shown
4. Open **[the tool](https://alexkomrakov.github.io/ga-export-decoder/)** and upload your screenshot(s)
5. Click the export button for your target app and import the downloaded file

## Privacy & Security

All decoding and conversion happens entirely in your browser using JavaScript. No backend server is involved. Your TOTP/HOTP secrets are never transmitted anywhere. You can verify this by inspecting the source code or running the tool offline.

## Running locally

```bash
git clone https://github.com/AlexKomrakov/ga-export-decoder.git
cd ga-export-decoder
python3 -m http.server 8000
# Open http://localhost:8000
```

No build step, no dependencies to install — just static HTML, CSS, and JavaScript.

## Credits

Based on [google-authenticator-exporter](https://github.com/yehudah/google-authenticator-exporter) by yehudah.

## License

MIT
