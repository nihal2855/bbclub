# BUFT Business Club (BBC) — Official Website

The official web platform for **BUFT Business Club (BBC)**, a student-led professional development organization at **BGMEA University of Fashion & Technology (BUFT)**, established on **20 April 2015**.

> **Developing Leaders. Inspiring Innovation. Creating Opportunities.**

---

## ✨ Key Features

* **Modern & Responsive UI:** Built with **Next.js (App Router)**, **Tailwind CSS**, and **DaisyUI** featuring a clean light theme (`#0d4a85` brand palette) and smooth micro-interactions.
* **Custom Hero Slider:** Dependency-free React cross-fade hero carousel with smooth zoom-out animations, progress bar indicators, touch/swipe support, and automatic pause on tab switch (`visibilitychange`).
* **Live Club Impact Stats:** Animated counter section (`react-countup`) displaying founding year (`2015`), active members (`500+`), alumni network (`600+`), and dynamically synced **total events count** from Firestore.
* **Events & Programs Portal:** Filterable event directory (`All`, `Upcoming`, `Running`, `Ended`) with detailed event pages, live status badges, and dynamic summary counters.
* **Admin Dashboard:**
  * **Hero Slider Management:** Upload, reorder, and delete slider images with real-time Firestore sync and on-demand cache revalidation.
  * **Partners Management:** Upload, edit names, reorder, and delete partner logos with live homepage pill preview.
  * **Popup & Content Management:** Manage announcements and site content dynamically.
* **Client-Side Image Optimization:** Automatic browser-based resizing and **WebP conversion** before uploading to **ImageKit** (skips `SVG` and `GIF` files to preserve vector sharpness and animation).
* **On-Demand ISR Caching:** Pages are cached indefinitely (`revalidate = false`) and refreshed instantly via dedicated `/api/revalidate-*` routes whenever changes are made in the dashboard.
* **Typography & SEO:** Optimized local font loading with `next/font/google` (**Manrope** for English and **Noto Serif Bengali** for Bangla), plus complete **Open Graph**, **Twitter Card**, and favicon metadata.

---

## 🛠️ Tech Stack

* **Framework:** [Next.js](https://nextjs.org/) (App Router)
* **Styling:** [Tailwind CSS](https://tailwindcss.com/) & [DaisyUI](https://daisyui.com/)
* **Icons:** [Lucide React](https://lucide.dev/)
* **Database & Auth:** [Firebase](https://firebase.google.com/) (Firestore & Authentication)
* **Media Storage:** [ImageKit](https://imagekit.io/)
* **Animations / Utilities:** `react-countup`, `nextjs-toploader`

---

## 📁 Project Structure (Overview)

```text
├── public/
│   └── Main_Logo.png            # Club logo & default favicon/OG image
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── imagekit-auth/       # Temporary upload signature endpoint
│   │   │   ├── imagekit-delete/     # ImageKit file deletion endpoint
│   │   │   ├── revalidate-slider/   # On-demand cache clear for hero slider
│   │   │   └── revalidate-partners/ # On-demand cache clear for partners
│   │   ├── dashboard/
│   │   │   ├── slider/              # Hero Slider management page
│   │   │   ├── partners/            # Partners management page
│   │   │   └── popup/               # Popup management page
│   │   ├── events/                  # Events listing & dynamic detail pages
│   │   ├── membership/              # Membership & Community/Culture page
│   │   ├── about-us/                # About BBC page
│   │   ├── globals.css              # Tailwind, DaisyUI & font theme variables
│   │   ├── layout.js                # Root layout, fonts, SEO & OG metadata
│   │   └── page.js                  # Homepage (ISR cached)
│   ├── components/
│   │   ├── homePage/                # Hero Slider, ClubStats, AboutUs, Partners, etc.
│   │   ├── Navbar.js
│   │   ├── Footer.js
│   │   └── SiteChrome.js
│   ├── context/
│   │   └── AuthContext.js           # Firebase auth provider
│   └── lib/
│       ├── firebase.js              # Firebase configuration
│       ├── events.js                # Event fetching & date badge helpers
│       ├── getHeroSliders.js
│       ├── getPartners.js
│       └── getPopup.js
```

---

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/your-username/your-repo-name.git
cd your-repo-name
```

### 2. Install dependencies

```bash
npm install
```

### 3. Run the development server

```bash
npm run dev
```

Open <http://localhost:3000> in your browser to view the application.

---

## 🌐 Deployment (Vercel)

1. Push your code to **GitHub**, **GitLab**, or **Bitbucket**.
2. Import the repository into [Vercel](https://vercel.com/).
3. Configure your production settings and deploy.

> **Tip for Social Previews:** After deploying to your live domain, use the [Meta Sharing Debugger](https://developers.facebook.com/tools/debug/) to scrape and refresh cached link previews on Facebook and Messenger.

---

## 📄 License

This project is maintained for **BUFT Business Club (BBC)**. All rights reserved.