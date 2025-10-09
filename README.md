# Vibe Learning

AI-powered problem solving assistant - mobile-first web app.

## Overview

Vibe Learning is a 100% client-side web application that helps solve coding and math problems using LLM-powered OCR and step-by-step tutoring. Built with mobile-first design for iOS and Android browsers.

### Key Features

- 📸 **Image OCR**: Extract text from any image format (HEIC, JPEG, PNG, WEBP)
- 🤖 **AI Tutoring**: Step-by-step problem solving with thinking process
- 💾 **Local Storage**: All data stored in browser IndexedDB
- 🌓 **Dark Mode**: True black background for OLED screens
- 🌍 **i18n Ready**: English and Chinese support
- 📱 **PWA**: Install as native app on mobile
- 🔒 **Privacy**: API keys never leave your device

## Tech Stack

- **Framework**: Vite + React 18 + TypeScript
- **Styling**: Tailwind CSS (mobile-first, dark mode)
- **State**: Zustand with persistence
- **Storage**: IndexedDB via Dexie
- **Icons**: Iconify + Lucide React
- **i18n**: i18next
- **Math**: MathJax v3 (deferred rendering)
- **PWA**: vite-plugin-pwa

## Setup

### Prerequisites

- Node.js 18+ and npm

### Installation

```bash
# Install dependencies
npm install --legacy-peer-deps

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### NPM Cache Permission Issue

If you encounter npm cache permission errors:

```bash
# Fix npm cache ownership (macOS/Linux)
sudo chown -R $(id -u):$(id -g) "$HOME/.npm"

# Then retry installation
npm install --legacy-peer-deps
```

## Development

### Project Structure

```
/src
  /app          - App.tsx, router.tsx
  /pages        - Home, Settings, Prepare, Verify, Solve, History
  /components   - Reusable UI components
  /state        - Zustand stores (settings, sessions)
  /lib          - Core utilities (openai, ocr, solve, images, storage)
  /types        - TypeScript type definitions
  /styles       - Global CSS and Tailwind config
```

### Key Configuration

- **Base URL**: Set in `vite.config.ts` for GitHub Pages deployment
- **API Key**: Stored locally, never in code
- **Model**: User-configurable, OpenAI-compatible endpoint

## Usage

1. **Settings**: Configure API key and model ID
2. **Start Solving**: Upload problem image
3. **Recognize**: OCR extracts text from image
4. **Verify**: Add optional context
5. **Solve**: Stream thinking + answer with MathJax
6. **History**: View past sessions with swipe-to-delete

## Deployment

### GitHub Pages

```bash
# Build with correct base path
npm run build

# Deploy dist/ to gh-pages branch
```

See [deployment workflow](.github/workflows/deploy.yml) for automated CI/CD.

## Architecture Highlights

- **Mobile Image Handling**: HEIC support, EXIF orientation, downscaling
- **Streaming**: Token-by-token LLM responses with retry-once policy
- **MathJax**: Deferred rendering after stream completes (memory safety)
- **Swipe Gestures**: Native-like swipe-to-delete on History
- **Export**: JSON with embedded images (filename: `vibe coding-YYYYMMDD-HHmm.json`)

## Security & Privacy

- API key stored in browser localStorage only
- Direct browser-to-LLM calls (no backend)
- No analytics or tracking
- Export excludes API key by default

## License

MIT

## Contributing

See [CLAUDE.md](./CLAUDE.md) for development guidance.
