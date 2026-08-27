<div align="center">
  <h1>Ævi</h1>
  <p><em>Your personal AI meal prep assistant</em></p>
  <img src="https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react" />
  <img src="https://img.shields.io/badge/Vite-5-646CFF?style=flat-square&logo=vite" />
  <img src="https://img.shields.io/badge/Claude-Sonnet-D4A853?style=flat-square" />
  <img src="https://img.shields.io/badge/License-MIT-8BAF8D?style=flat-square" />
</div>

---

## What is Ævi?

Ævi is a beautifully designed, AI-powered meal prep assistant built with React and Claude. It helps you plan your week, discover new recipes tailored to your taste, and manage your shopping list — all in one place.

### Features

- 🤖 **AI chat assistant** — powered by Claude Sonnet, fully aware of your dietary preferences, cuisine favourites, and cooking constraints
- 🍽️ **Smart meal planning** — ask Ævi to plan your week and meals appear instantly in your schedule
- 🛒 **Dynamic shopping list** — add ingredients from saved meals, adjust portions, and tick items off as you shop
- 📸 **Food photography** — beautiful meal photos pulled automatically from Unsplash for every suggestion
- 🔄 **Cross-device sync** — your meals, chat history, and shopping list persist across sessions
- ✨ **Personalised profile** — diet style, cuisine preferences, avoidances, prep time, and adventurousness all baked in

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 18 + Vite |
| AI | Anthropic Claude Sonnet (`claude-sonnet-4-20250514`) |
| Styling | Inline styles with design token system |
| Typography | Cormorant Garamond + DM Sans (Google Fonts) |
| Photos | Unsplash CDN (direct photo URLs, no API key needed) |
| Storage | `window.storage` (Claude artifact shared storage) |

---

## Getting Started

### Prerequisites

- Node.js 18+
- An [Anthropic API key](https://console.anthropic.com)

### Installation

```bash
# 1. Clone the repo
git clone https://github.com/YOUR_USERNAME/aevi.git
cd aevi

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env
# Edit .env and add your Anthropic API key

# 4. Start the dev server
npm run dev
```

The app will open at `http://localhost:3000`.

### Build for production

```bash
npm run build
npm run preview
```

---

## Project Structure

```
aevi/
├── public/
│   └── favicon.svg
├── src/
│   ├── App.jsx          # Full application (single-file architecture)
│   └── main.jsx         # React entry point
├── .env.example         # Environment variable template
├── .gitignore
├── index.html
├── package.json
├── README.md
└── vite.config.js
```

---

## Personalisation

Ævi is pre-configured with a user profile in `src/App.jsx`. To customise it for yourself, find the `USER_PROFILE` constant near the bottom of the file:

```js
const USER_PROFILE = {
  name: "Your Name",
  diet: "High protein",           // dietary style
  cuisines: ["Mediterranean", "Japanese", "Indian"],  // favourite cuisines
  prepTime: "Under 20 min",       // preferred cooking time
  avoidances: ["Spicy food"],     // ingredients to avoid
  goal: "Eat healthier",          // food goal
  adventurousness: "Very adventurous", // how surprising recipes should be
};
```

---

## Deploying

### Vercel (recommended)
```bash
npm i -g vercel
vercel
```

### Netlify
```bash
npm run build
# Drag the dist/ folder to netlify.com/drop
```

---

## Roadmap

- [ ] Swap the `window.storage` layer for a real backend (Supabase / Firebase)
- [ ] Add wearable integration (Apple Health, Google Fit)
- [ ] Weekly nutrition summary and macro tracking
- [ ] Recipe scaling for multiple servings
- [ ] Export shopping list to Apple Reminders / Google Tasks
- [ ] Meal photo upload from camera roll

---

## License

MIT — do whatever you want with it.

---

<div align="center">
  <p>Built with ☕ and Claude</p>
</div>
