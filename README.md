# 🎨 Sketchpad — Interactive Drawing & Vector Art Web App

An offline-ready, high-performance drawing and vector art application built with **React**, **TypeScript**, **Tailwind CSS**, and **Vite**. Features symmetry drawing, neon glow brushes, spray cans, rainbow brushes, SVG export, PNG export, and a standalone single-file HTML generator.

---

## 🚀 Running & Deploying on GitHub (GitHub Pages)

This repository is pre-configured with a **GitHub Actions CI/CD workflow** (`.github/workflows/deploy.yml`) and relative asset paths (`base: './'`) in Vite so it works instantly on GitHub Pages!

### Step 1: Push to your GitHub Repository
1. Create a new repository on [GitHub](https://github.com/).
2. Push this project to your `main` (or `master`) branch:
   ```bash
   git init
   git add .
   git commit -m "Initial Sketchpad commit"
   git branch -M main
   git remote add origin https://github.com/<YOUR_USERNAME>/<YOUR_REPOSITORY>.git
   git push -u origin main
   ```

### Step 2: Enable GitHub Pages in your Repository Settings
1. Go to your GitHub repository in your web browser.
2. Click on **Settings** tab at the top.
3. In the left sidebar, click on **Pages** (under the **Code and automation** section).
4. Under **Build and deployment** > **Source**, change from *Deploy from a branch* to **GitHub Actions**.
5. That's it! GitHub will automatically trigger the included workflow (`.github/workflows/deploy.yml`) and deploy your Sketchpad app to:
   ```
   https://<YOUR_USERNAME>.github.io/<YOUR_REPOSITORY>/
   ```
   Every time you push new code to `main`, it will rebuild and update automatically!

---

## 💻 Running Locally

1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Start the local development server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

---

## 📦 Building Standalone Single HTML File

Sketchpad is configured with `vite-plugin-singlefile`. You can compile the entire application (HTML, CSS, JavaScript, icons, and fonts) into one portable `index.html` file:

```bash
npm run build
```

- The compiled standalone file will be located in **`dist/index.html`**.
- You can double-click `dist/index.html` to open it offline in any web browser without a web server!
- You can also use the in-app **"Export HTML"** button in the top toolbar to download the current drawing as a standalone HTML file at any time.
