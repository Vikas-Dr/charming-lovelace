# 📊 Result Dekho — VTU Edition

> A fast, modern, student-friendly result portal for **Visvesvaraya Technological University (VTU)** students. Check your semester results instantly, without navigating through the clunky official portal.

<div align="center">

![Result Dekho Banner](https://img.shields.io/badge/VTU-Result%20Portal-blue?style=for-the-badge&logo=graduation-cap)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react)
![Vite](https://img.shields.io/badge/Vite-Latest-646CFF?style=for-the-badge&logo=vite)
![Deployed on Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-000?style=for-the-badge&logo=vercel)

**[🌐 Live Demo](https://resultdekho-nitjsr.vercel.app/)** | **[🐛 Report a Bug](https://github.com/your-username/result-dekho-vtu/issues)** | **[✨ Request a Feature](https://github.com/your-username/result-dekho-vtu/issues)**

</div>

---

## 🎓 About the Project

**Result Dekho – VTU** is a clean, fast, and mobile-friendly web application that allows VTU students to view their semester examination results with ease. Instead of the sluggish official portal, this app provides an intuitive UI to quickly fetch and display result data.

This project was originally inspired by the NITJSR result portal and has been redesigned and extended specifically for **Visvesvaraya Technological University (VTU)**, one of the largest technical universities in India (Belagavi, Karnataka).

### 🏛️ About VTU

[Visvesvaraya Technological University (VTU)](https://vtu.ac.in) is a collegiate public state university located in Belagavi, Karnataka, India. It affiliates over 200 engineering colleges across Karnataka and serves hundreds of thousands of engineering students.

---

## ✨ Features

- 🔍 **Quick Result Lookup** — Enter your USN (University Seat Number) and get results instantly
- 📋 **Semester-wise Results** — View results for any semester
- 📱 **Fully Responsive** — Works great on mobile, tablet, and desktop
- ⚡ **Blazing Fast** — Built with React 19 + Vite for near-instant load times
- 🌙 **Clean UI** — Minimal, distraction-free interface focused on clarity
- 📥 **Downloadable Results** — Save/print your marksheet with ease
- 🔄 **Real-time Fetching** — Always fetches the latest data from VTU servers

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| ⚛️ **React 19** | Frontend UI framework |
| ⚡ **Vite** | Build tool & dev server |
| 🎨 **CSS / TailwindCSS** | Styling & responsive layout |
| 🌐 **VTU Results API** | Data source for result fetching |
| ☁️ **Vercel** | Deployment & hosting |

---

## 🚀 Getting Started

### Prerequisites

Make sure you have the following installed:

- **Node.js** (v18 or higher) — [Download here](https://nodejs.org/)
- **npm** or **yarn**

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/result-dekho-vtu.git
   cd result-dekho-vtu
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   Fill in your VTU API endpoint or proxy URL (see [Configuration](#configuration)).

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## ⚙️ Configuration

Create a `.env` file in the root of the project:

```env
VITE_VTU_API_BASE_URL=https://your-api-proxy-url.com
VITE_APP_TITLE=Result Dekho – VTU
```

> **Note:** Direct API calls to VTU servers may require a CORS proxy due to cross-origin restrictions. Make sure to set up your own proxy or use an appropriate backend.

---

## 📁 Project Structure

```
result-dekho-vtu/
├── public/
│   └── websiteLogo.jpeg        # Site favicon/logo
├── src/
│   ├── components/             # Reusable UI components
│   │   ├── ResultCard.jsx      # Displays individual subject marks
│   │   ├── SearchBar.jsx       # USN input & semester selector
│   │   └── ...
│   ├── pages/                  # Route-level page components
│   │   ├── HomePage.jsx
│   │   └── ResultPage.jsx
│   ├── services/               # API integration logic
│   │   └── vtuApi.js           # VTU result fetching service
│   ├── App.jsx                 # Root component with routing
│   ├── main.jsx                # React DOM entry point
│   └── index.css               # Global styles
├── .env.example
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

---

## 🧑‍💻 How to Use

1. Visit the live site at [resultdekho-nitjsr.vercel.app](https://resultdekho-nitjsr.vercel.app/)
2. Enter your **VTU USN** (e.g., `1VT22CS001`)
3. Select the desired **semester**
4. Click **"Get Result"**
5. View your subject-wise marks, SGPA, and CGPA

---

## 🤝 Contributing

Contributions are always welcome! Here's how to get started:

1. **Fork** the repository
2. Create a new branch:
   ```bash
   git checkout -b feature/your-feature-name
   ```
3. Make your changes and commit:
   ```bash
   git commit -m "feat: add your feature description"
   ```
4. Push to your fork:
   ```bash
   git push origin feature/your-feature-name
   ```
5. Open a **Pull Request** against the `main` branch

### Commit Message Convention

This project follows [Conventional Commits](https://www.conventionalcommits.org/):

| Prefix | Description |
|---|---|
| `feat:` | A new feature |
| `fix:` | A bug fix |
| `docs:` | Documentation changes |
| `style:` | Code style changes (formatting, etc.) |
| `refactor:` | Code refactoring |
| `chore:` | Maintenance tasks |

---

## 🧰 Skills & Knowledge Areas

This project is a great learning ground for the following skills:

### 🖥️ Frontend Development
- **React.js (v19)** — Component architecture, hooks (`useState`, `useEffect`, `useContext`), React Router for SPA navigation
- **Vite** — Modern build tooling, HMR, tree-shaking, optimized production builds
- **CSS / Responsive Design** — Flexbox, Grid, media queries, mobile-first approach
- **Web Performance** — Code splitting, lazy loading, optimized asset delivery via Vercel CDN

### 🌐 API & Data Integration
- **REST API consumption** — Fetching VTU result data via `fetch` / `axios`
- **CORS handling** — Proxy configuration for cross-origin API requests
- **Error handling & loading states** — Graceful UX for failed or slow API calls
- **Data parsing & transformation** — Normalizing raw result data into display-ready format

### ☁️ Deployment & DevOps
- **Vercel** — Zero-config deployment, environment variable management, preview deployments
- **Git & GitHub** — Version control, branching strategy, pull requests
- **Environment configuration** — `.env` files, secrets management

### 🎨 UI/UX Design
- **Component design** — Reusable, accessible, and composable UI components
- **UX writing** — Clear labels, error messages, and user guidance
- **Accessibility (a11y)** — Semantic HTML, ARIA attributes, keyboard navigation

### 🔧 Software Engineering
- **SPA Architecture** — Client-side routing, state management patterns
- **Code organization** — Feature-based folder structure, separation of concerns
- **Open-source contribution** — Forking, PRs, code review etiquette

---

## 📸 Screenshots

> *(Add screenshots here once the VTU version UI is finalized)*

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).

---

## 🙏 Acknowledgements

- **VTU (Visvesvaraya Technological University)** — For providing publicly accessible result data
- Original **NITJSR Result Dekho** project — For inspiring the architecture and concept
- The **React** and **Vite** open-source communities

---

<div align="center">

Made with ❤️ for VTU students

⭐ If this project helped you, please consider giving it a star!

</div>
