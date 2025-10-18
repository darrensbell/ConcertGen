# Blueprint: DBCE Production Management App

## Overview

This document outlines the development plan and features for the DBCE Production Management App. The application is designed to streamline the process of managing theatrical and event productions, from initial setup to show scheduling and budgeting.

---

## V1: New Production Form

### 1. Objective

Create a user interface for adding a new production and its associated shows to the database. The design will be modern, clean, and intuitive, drawing inspiration from Apple's design philosophy.

### 2. Core Features

*   **Production Details Form:** A card-based form to input the main details for a new production, including:
    *   Artist Name
    *   Agent Name
    *   Agent Email
*   **Dynamic Show List:** An interactive section within the form to add, edit, and remove individual show dates and times.
*   **Database Integration:** On submission, the form will securely send the data to the Supabase backend, creating a new entry in `dbce_production` and corresponding entries in `dbce_show`.
*   **Visual Design:**
    *   **Layout:** A clean, spacious layout with a single, prominent form card.
    *   **Style:** "Glassmorphic" cards with background blur and subtle transparency.
    *   **Typography:** A modern, sans-serif font stack (e.g., Inter, SF Pro).
    *   **Color Palette:** A minimalist color scheme with a vibrant accent color for interactive elements.
    *   **Iconography:** Use of icons to enhance usability and provide clear visual cues.

### 3. Technical Implementation

*   **Component Library:** Material-UI (MUI) for a comprehensive set of well-designed and accessible components.
*   **Routing:** `react-router-dom` for managing navigation.
*   **State Management:** React hooks (`useState`) for managing form data.
*   **Styling:** MUI's theming engine for customizations, supplemented with global CSS for background textures and layout.
*   **Database Client:** `@supabase/supabase-js` for interacting with the backend.

---

## V2: Production Dashboard

### 1. Objective

To provide a centralized view of all created productions and their associated shows, allowing users to easily manage, edit, and delete them, and to access the budgeting tool for each show.

### 2. Core Features

*   **Unified Data Fetching:** Fetches all productions and their related shows (including venue names) in a single, efficient query.
*   **Production Cards:** Each card displays key production information (artist, agent, contact) and now includes a dedicated section for its shows.
*   **Show List:** Within each production card, a list of shows is displayed, sorted by date. Each show item includes:
    *   The show's date.
    *   The venue name.
    *   A "Manage Budget" button.
*   **Management Actions:**
    *   **Edit Production:** A link to a future form for editing the core production details.
    *   **Delete Production:** A button that safely deletes the production and all of its associated shows after user confirmation.
    *   **Manage Budget:** A link for each show (e.g., `/show/:id/budget`) that will lead to the budget management interface for that specific show.
*   **Navigation:** The primary navigation in the sidebar links to this dashboard, which serves as the application's home page.

### 3. Technical Implementation

*   **Component:** `src/components/ProductionList/ProductionList.jsx` handles all logic for fetching, displaying, and managing productions and their shows.
*   **Data Fetching:** The Supabase query was updated to use a join (`select('*, dbce_show(*, dbce_venue(venue_name))')`) to retrieve all necessary data at once.
*   **Styling:** The `ProductionList.css` stylesheet was enhanced to include styles for the new shows section, show list, and the "Manage Budget" buttons, ensuring a clean and organized presentation.
*   **Routing:** The main router in `App.jsx` includes a new route placeholder (`/show/:id/budget`) to pave the way for the budgeting feature.
