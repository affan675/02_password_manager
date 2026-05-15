🔒 VAULT — Password Manager
VAULT is a sleek, client-side-only password manager built with Vanilla Web Technologies (HTML, CSS, JavaScript). It features a modern dark-glassmorphism interface with neon accents, client-side encryption, and a built-in cryptographically secure password generator.

✨ Features
Client-Side Storage & Encryption: Passwords are encrypted locally in the browser. No data is ever sent to a remote server.

PIN Authentication: Secure entry via a 6-digit PIN. Features brute-force protection with automatic lockouts after 5 failed attempts.

Password Generator: Generate secure passwords using the Web Crypto API. Choose between three tiers:

Easy: 8 characters (lowercase + digits).

Medium: 12 characters (mixed case + digits).

Strong: 16 characters (full alphabet + symbols).

Modern UI/UX: Stunning glassmorphism design, custom cursor trails, toast notifications, and smooth animations.

Zero Dependencies: Pure vanilla JavaScript, CSS, and HTML.

🚀 Quick Start
Since VAULT is completely client-side, getting started is simple.

Clone the repository:

Bash
git clone https://github.com/affan675/02-password-manager.git
Open the app:
Simply open index.html in any modern web browser. And the LOCK is 111119.

Host it:
You can easily host this project on GitHub Pages, Netlify, or Vercel with zero configuration.

🔑 Default Access
To evaluate the app, use the default hardcoded PIN:
PIN: 111119.

(Note: To change this, modify the VALID_PIN variable inside pin-auth.js.)

📁 Project Structure
The codebase is organized modularly for maintainability:

index.html: The main application structure and UI layout.

style.css: Core styles, glassmorphism theme, and responsive design.

cursor.css: Custom cursor canvas overlay styles.

js/app.js: Application entry point and orchestrator.

js/pin-auth.js: Handles PIN hashing, verification, and lockout logic.

js/password-manager.js: CRUD operations and persistence logic.

js/generator.js: Cryptographically-strong password generation logic.

js/storage.js: Logic for persisting the encrypted vault.

js/ui.js: DOM manipulation and event listeners.

js/cursor.js: Custom cursor painting and trailing logic.

🛡️ Security Disclaimer
This application is designed as a client-side implementation of web security concepts.

HTTPS Required: If hosting publicly, ensure you serve the site over HTTPS, as the crypto.subtle API requires a secure context to function.

Data Locality: Your encrypted vault is stored strictly in the browser's localStorage. Clearing your browser data will delete your saved passwords.

📄 License
Distributed under the MIT License.