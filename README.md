# CineVault — Movie Search Application (Assignment 10)

A comprehensive, editorial cinema search and personal archive web application built with **React**, **Vite**, **Tailwind CSS**, and the **OMDb API**.

## Features

- **Editorial Cinema Theme & Layout**:
  - Warm Archival Paper (`#F5F2EB`), Crisp Ivory (`#FFFDF9`), Charcoal Ink (`#161513`), 35mm Vermilion (`#C83E2B`), Ochre (`#9E6307`), and Forest Sage (`#256B4E`) print-inspired editorial palette.
  - **Featured Selection** spotlight card highlighting the lead result with multi-source critic badges and quick actions.
  - **Grid & List View** switchers plus current-page sorting in both Explore and Favorites views.
- **Movie Search (`?s=...`, `?i=...`)**:
  - Search by title keywords or directly by IMDb ID (e.g., `tt0468569`).
  - Filter by media format (`All Types`, `Movies`, `Series`, `Episodes`) via OMDb `type` and release year via `y`.
  - Keyboard shortcut (`/`), quick discovery picks, and persisted recent searches.
- **Movie Details (`?i=...&plot=full`)**:
  - Dedicated modal view with full plot synopsis, release metadata, runtime, certification (`Rated`), director, writers, cast pills, awards & accolades, language/country, and box office/studio details.
  - Keyboard navigation (`Esc` to close, `←`/`→` to step through results or favorites).
- **Multi-Source Ratings**:
  - Unified visual dashboard displaying **IMDb** score & vote count, **Rotten Tomatoes** Tomatometer & status, **Metacritic** Metascore tier, plus any additional OMDb `Ratings[]` entries.
  - Optional one-click **"Load Ratings on Cards"** batch hydration in Live OMDb mode (with bounded concurrency and local caching).
- **Poster Artwork & Lightbox**:
  - 2:3 movie poster rendering with HTTPS normalization, shimmer loading state, full-screen **Expand Poster** lightbox, and bespoke typographic fallback artwork when OMDb returns `"N/A"` or an image fails to load.
- **Pagination (`?page=1..100`)**:
  - First / Previous / numbered page window with ellipsis / Next / Last controls, result range indicator, Jump-to-Page input, and handling of OMDb's 100-page (1,000-result) pagination ceiling.
- **Favorites — Add to and Select from**:
  - One-click heart toggle on every movie card and inside Movie Details (saved in `localStorage` and enriched with full metadata).
  - **Quick-Select Favorites** bar while exploring so you can select and inspect any favorite directly without losing your search page.
  - Dedicated **Favorites** library tab with live summary statistics, Top Rated Pick highlight, text/type filtering, sorting (Recently Added, Highest IMDb Rating, Newest Year, Title A–Z), Grid/List layout toggle, JSON export, and click-to-select Movie Details.
- **Live OMDb API & Sample Archive Mode**:
  - Works with your personal OMDb API key via `.env` (`VITE_OMDB_API_KEY`) or the in-app **OMDb API Configuration** modal (with live key verification).
  - Includes a built-in **26-title Sample Archive** mode with offline SVG posters so all search, detail, rating, pagination, and favorite workflows work out of the box even before connecting a live key.

## Getting Started

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Optional — Configure an OMDb API key via `.env`** (or enter it in the app UI):
   ```bash
   cp .env.example .env
   # Add your key from https://www.omdbapi.com/apikey.aspx to VITE_OMDB_API_KEY
   ```

3. **Run the development server**:
   ```bash
   npm run dev
   ```

4. **Run tests, lint, and production build**:
   ```bash
   npm test
   npm run lint
   npm run build
   ```
