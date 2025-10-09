Vibe Learning

Vibe Learning is a website designed to simplify how students use large language models (LLMs) to solve problems.
It streamlines the workflow by using multimodal models for handwritten and problem text recognition, allowing students to convert their written solution steps into text that’s easy for reasoning-based LLMs to understand.
It comes with pre-tuned prompts and an easy setup — just configure your API once and start using it right away.

⸻

Core Features
	•	✅ OpenAI-Compatible API – Built on the OpenAI API format with streaming output support.
	•	📸 Multi-Format Image Recognition – Supports HEIC, JPEG, PNG, WEBP, and more; automatically performs OCR on problem images or photos.
	•	🤖 Visualized Reasoning Process – Real-time streaming of the model’s step-by-step reasoning, with one-click rendering of Markdown + LaTeX (MathJax v3), achieving a Jupyter-like effect.
	•	💾 Local Data Storage – All problems, steps, and history are stored locally in the browser via IndexedDB — no server needed.
	•	🌓 Dark Mode & Mobile Optimization – A mobile-first UI built with Tailwind CSS, supporting OLED true-black theme.
	•	🌍 Multilingual Support – Built-in English and Chinese internationalization.
	•	📱 PWA Application – Can be installed to the home screen and used offline for core features.
	•	🔒 Privacy & Security – API keys are stored locally only; never sent to any backend.
	•	✅ Memory-Friendly Rendering – Manual “Render” button for LaTeX (currently non-functional).

⸻

Tech Stack Overview
	•	Framework: Vite + React 18 + TypeScript
	•	Styling: Tailwind CSS (mobile-first, dark mode)
	•	State Management: Zustand (with persistence)
	•	Data Storage: Dexie (IndexedDB wrapper)
	•	Internationalization: i18next
	•	Math Rendering: MathJax v3 (lazy-loaded)
	•	PWA: vite-plugin-pwa

⸻

Pending Features (vibe-coding section)
	•	Fix LaTeX rendering issues (see Jupyter Lab for reference)
	•	Add multimodal toggle option

⸻

Installation & Run

Requires Node.js 18+ and npm.

# Install dependencies
npm install --legacy-peer-deps

# Start the dev server
npm run dev

# Build for production
npm run build

# Preview the production build
npm run preview

If you encounter npm permission issues, try:

sudo chown -R $(id -u):$(id -g) "$HOME/.npm"
npm install --legacy-peer-deps


⸻

How to Use
	1.	Settings – Enter your API base URL, token, and model name in the Settings page.
	2.	Prepare Problem – Upload or take a photo of the problem (optionally include your solution steps or official answers), then click “Recognize.”
	3.	Add Context – Supplement with steps, notes, or background info if needed.
	4.	Solve – Click “Start Solving” to watch the model’s live reasoning process.
	5.	Render – Once done, click “Render” to format the final Markdown + LaTeX output (currently unavailable).
	6.	History – Review, copy, or continue previous sessions under “History.”

⸻

Project Structure (Overview)

/src
  /app        - App.tsx and routing
  /pages      - Home, Settings, Prepare, Verify, Solve, History
  /components - Reusable UI components
  /state      - Zustand stores
  /lib        - Core utilities: OCR, LLM, storage, etc.
  /types      - TypeScript type definitions
  /styles     - Global styles & Tailwind config


⸻

Deployment Tips

Suitable for static hosting like GitHub Pages:

npm run build

Then deploy the contents of the dist/ folder to your target service.
Example CI/CD setup: .github/workflows/deploy.yml.

⸻

Security & Privacy
	•	API keys are only stored locally in the browser’s localStorage.
	•	All API requests go directly from the browser to your chosen model endpoint — no intermediary servers.
	•	No analytics, telemetry, or tracking scripts are included.
	•	When exporting history, sensitive credentials are automatically excluded.

⸻

Contributing

Issues and pull requests are welcome!
See CLAUDE.md for the development guide.
Licensed under the MIT License.