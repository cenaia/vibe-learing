# Vibe Learning

Vibe Learning is a fully client-side AI problem-solving assistant designed for mobile browsers. It combines OCR with large language models to walk through coding and math problems, stream the reasoning steps, and render Markdown + LaTeX just like Jupyter notebooks.

## Highlights

- 📸 **Multi-format OCR**: Capture questions from HEIC, JPEG, PNG, WEBP, and more, then convert them into editable text.
- 🤖 **Transparent Reasoning**: Watch the model stream its thinking process and convert it to Markdown + MathJax (`Render` button).
- 💾 **100% Local Storage**: Everything stays in the browser via IndexedDB—no servers required.
- 🌓 **Mobile & Dark Mode**: Tailwind-powered, mobile-first UI with OLED-friendly true black dark theme.
- 🌍 **Bilingual UI**: English and Chinese translations ready to go.
- 📱 **Installable PWA**: Add to home screen and use offline for the core workflow.
- 🔒 **Privacy-first**: Your API key never leaves the device.

## Tech Stack

- **Framework**: Vite + React 18 + TypeScript  
- **Styling**: Tailwind CSS (mobile-first, dark mode)  
- **State**: Zustand with persistence  
- **Storage**: Dexie-powered IndexedDB  
- **Internationalization**: i18next  
- **Math Rendering**: MathJax v3 (on-demand typesetting)  
- **PWA**: vite-plugin-pwa

## Getting Started

> Requirements: Node.js 18+ and npm.

```bash
# Install dependencies
npm install --legacy-peer-deps

# Start the dev server
npm run dev

# Build for production
npm run build

# Preview the production build
npm run preview
```

Encounter npm cache permission issues?

```bash
sudo chown -R $(id -u):$(id -g) "$HOME/.npm"
npm install --legacy-peer-deps
```

## Usage Guide

1. **Settings** – Enter your API key and choose the target model.
2. **Start Solving** – Upload a question image or paste text.
3. **Recognize** – Run OCR to extract the prompt; add optional context under extra sections.
4. **Solve** – Watch the live stream of the assistant’s reasoning and answer.
5. **Render** – Click the `Render` button to collapse the raw stream and view Markdown + LaTeX output.
6. **History** – Revisit previous sessions, copy results, re-run (`Ask Again`), or issue follow-up questions.

## Project Structure

```
/src
  /app        - App.tsx and routing
  /pages      - Home, Settings, Prepare, Verify, Solve, History
  /components - Reusable UI building blocks
  /state      - Zustand stores for settings and sessions
  /lib        - Core utilities: OCR, LLM calls, storage, math
  /types      - Shared TypeScript definitions
  /styles     - Global styling and Tailwind config
```

## Deployment Tips

Suitable for static hosting (GitHub Pages, Netlify, etc.):

```bash
npm run build
```

Deploy the `dist/` directory to your hosting provider. See the CI example in `.github/workflows/deploy.yml`.

## Security & Privacy

- API keys reside solely in browser storage.
- The browser communicates directly with the LLM endpoint—no intermediary servers.
- No analytics or tracking scripts.
- Exports omit credentials by default.

## License & Contributing

Vibe Learning is released under the MIT License.  
Contribution guidelines and additional notes are available in [CLAUDE.md](./CLAUDE.md).
