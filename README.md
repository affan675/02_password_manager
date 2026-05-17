<div align="center">

# 🔐 VAULT

### A Modern, Client-Side Password Manager

**Sleek • Secure • Zero-Trust • Open Source**

[Live Demo](https://affan675.github.io/02-password-manager) • [Report Bug](https://github.com/affan675/02-password-manager/issues) • [Request Feature](https://github.com/affan675/02-password-manager/issues)

</div>

---

## 📊 Badges

<div align="center">

![License](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)
![Language](https://img.shields.io/badge/Language-JavaScript-yellow.svg?style=flat-square)
![Status](https://img.shields.io/badge/Status-Active-brightgreen.svg?style=flat-square)
![Dependencies](https://img.shields.io/badge/Dependencies-Zero-success.svg?style=flat-square)
![Security](https://img.shields.io/badge/Security-Client--Side-orange.svg?style=flat-square)
![Made with](https://img.shields.io/badge/Made%20with-Vanilla%20JS-ff69b4.svg?style=flat-square)

</div>

---

## 📝 About

**VAULT** is a sleek, **client-side-only password manager** built entirely with Vanilla Web Technologies (HTML, CSS, JavaScript). It combines modern glassmorphism design with enterprise-grade encryption, ensuring your passwords remain secure and never leave your browser.

### Why VAULT?

✅ **Your Data, Your Control** — All encryption happens client-side; nothing is sent to remote servers  
✅ **Zero Dependencies** — Pure vanilla JavaScript—no bloated frameworks  
✅ **Beautiful Design** — Stunning glassmorphism interface with smooth animations  
✅ **Production-Ready** — PIN authentication with brute-force protection  
✅ **Web Crypto API** — Industry-standard cryptographic security  

---

## ✨ Features

### 🔒 Security First
- **Client-Side Encryption**: Passwords encrypted locally using Web Crypto API
- **PIN Authentication**: Secure 6-digit PIN entry with brute-force protection (lockout after 5 failed attempts)
- **No Server Communication**: Your vault never leaves your machine
- **HTTPS Ready**: Compatible with secure deployment

### 🔑 Password Generator
Generate cryptographically secure passwords in three strength tiers:
- **Easy**: 8 characters (lowercase + digits)
- **Medium**: 12 characters (mixed case + digits)
- **Strong**: 16 characters (full alphabet + symbols)

### 🎨 Modern User Experience
- Stunning glassmorphism design with neon accents
- Custom animated cursor trails
- Smooth toast notifications
- Responsive dark theme
- Intuitive password management CRUD operations

### ⚡ Zero Dependencies
- No npm, no build process, no frameworks
- Single HTML file—just open and run
- ~5KB total size (minified)

---

## 📸 Screenshots

<div align="center">

### Glassmorphic Design
![Glassmorphic Interface](assets/screenshots/glassmorphic.JPG?style=flat-square)

### Home Screen
![Home Interface](assets/screenshots/home.JPG?style=flat-square)

### Desktop Experience
![Desktop View](assets/screenshots/home_dextop.png?style=flat-square)

### Custom Cursor Trail
![Cursor Effect](assets/screenshots/cursor.JPG?style=flat-square)

</div>

---

## 🛠️ Tech Stack

| Category | Technology |
|----------|------------|
| **Frontend** | HTML5, CSS3, Vanilla JavaScript (ES6+) |
| **Security** | Web Crypto API, PBKDF2, AES-GCM Encryption |
| **Storage** | Browser LocalStorage |
| **UI/UX** | CSS Glassmorphism, Canvas API, Custom Cursors |
| **Build** | Zero-dependency (no build process) |

---

## 🚀 Installation & Setup

### Method 1: Direct Browser (Easiest)
```bash
git clone https://github.com/affan675/02-password-manager.git
cd 02-password-manager
```
Simply open `index.html` in your browser and you're ready to go!

### Method 2: Local Server (Recommended for HTTPS)
```bash
# Using Python 3
python -m http.server 8000

# Using Node.js (http-server)
npx http-server

# Using Live Server (VS Code extension)
# Right-click index.html → "Open with Live Server"
```

### Method 3: Deploy Live
Deploy instantly to GitHub Pages, Netlify, or Vercel:

```bash
# GitHub Pages
git push origin main  # Auto-deploys from gh-pages branch

# Netlify / Vercel
# Connect your GitHub repo and they auto-detect the project
```

---

## 💡 Usage

### First Time Setup
1. Open the application in your browser
2. You'll see the PIN entry screen
3. Enter the default PIN: **`111119`**
4. Set your own PIN by modifying `VALID_PIN` in `js/pin-auth.js`

### Managing Passwords
- **Add**: Click "Add Password" and fill in the details
- **View**: Passwords are decrypted and displayed only after PIN verification
- **Copy**: Click the copy icon to quickly copy passwords
- **Edit**: Update existing password entries on the fly
- **Delete**: Remove passwords with one click
- **Lock**: Click the lock button to encrypt and hide your vault

### Generating Passwords
- Click the "Generate Password" button
- Select difficulty: Easy, Medium, or Strong
- Copy the generated password directly to your clipboard

---

## 📁 Project Structure

```
02-password-manager/
├── index.html                 # Main application structure
├── LICENSE                    # MIT License
├── README.md                  # This file
│
├── css/
│   ├── style.css             # Core styles & glassmorphism theme
│   └── cursor.css            # Custom cursor overlay styles
│
├── js/
│   ├── app.js                # Entry point & app orchestrator
│   ├── pin-auth.js           # PIN verification & lockout logic
│   ├── password-manager.js   # CRUD operations & persistence
│   ├── generator.js          # Cryptographic password generation
│   ├── storage.js            # Encryption/decryption logic
│   ├── ui.js                 # DOM manipulation & event handlers
│   └── cursor.js             # Custom cursor animation
│
└── assets/
    └── screenshots/          # Project showcase images
```

### Module Breakdown

| Module | Purpose |
|--------|---------|
| `app.js` | Orchestrates all modules and handles app lifecycle |
| `pin-auth.js` | Secure PIN hashing, verification, and brute-force protection |
| `password-manager.js` | Password CRUD operations and memory management |
| `generator.js` | Cryptographically secure password generation |
| `storage.js` | AES-GCM encryption and localStorage management |
| `ui.js` | Event listeners, DOM rendering, and UX interactions |
| `cursor.js` | Canvas-based animated cursor trails |

---

## 🔐 Security Considerations

### ✅ Best Practices Implemented
- Client-side encryption using Web Crypto API
- PBKDF2 key derivation from PIN
- AES-GCM authenticated encryption
- No network requests for sensitive data
- Automatic session management

### ⚠️ Important Notes

**HTTPS Required**: If hosting publicly, always serve over HTTPS. The Web Crypto API requires a secure context.

```bash
# Test HTTPS locally with Python
python -m http.server 8000 --certfile=cert.pem --keyfile=key.pem
```

**Data Locality**: Your encrypted vault is stored exclusively in browser localStorage:
- ✅ Survives page refreshes
- ✅ Encrypted at rest
- ⚠️ Clearing browser data will delete your vault (backup first!)

**PIN Security**: Change the default PIN immediately in `js/pin-auth.js`:
```javascript
const VALID_PIN = "111119"; // Change this to your PIN
```

---

## 🎯 Future Improvements

- [ ] Cloud sync with end-to-end encryption
- [ ] Multi-device support & cross-platform app
- [ ] Biometric authentication (fingerprint, Face ID)
- [ ] Password strength meter
- [ ] Import/Export functionality
- [ ] Two-factor authentication (2FA)
- [ ] Dark/Light theme toggle
- [ ] Search and filter passwords
- [ ] Password categories and tags
- [ ] Auto-fill browser integration

---

## 🤝 Contributing

We welcome contributions! Here's how to get started:

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

### Code Guidelines
- Keep it vanilla (no frameworks/libraries)
- Follow existing code style and naming conventions
- Add comments for complex logic
- Test across modern browsers
- Update this README if adding features

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

**Quick Summary**:
- ✅ Use for personal or commercial projects
- ✅ Modify and distribute
- ✅ Add your own copyright notice
- ⚠️ Liability disclaimer applies

---

## 👨‍💻 Author

**Affan Adil**

- GitHub: [@affan675](https://github.com/affan675)
- Project: [VAULT Password Manager](https://github.com/affan675/02-password-manager)

---

## 🌟 Show Your Support

If you found this project helpful, please consider:
- ⭐ **Starring** the repository
- 🐛 **Reporting bugs** or **suggesting features**
- 🔄 **Sharing** with your network
- 💬 **Contributing** to the codebase

---

<div align="center">

### Made with ❤️ | Security First | Open Source

**[↑ Back to Top](#vault)**

</div>