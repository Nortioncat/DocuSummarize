# DocuSummarize - Frontend Implementation

## Overview
This repository contains the front-end implementation for DocuSummarize, a web application that extracts text from PDFs and provides user-defined summaries (short, medium, long, custom lengths). 

## Design Patterns & Development Process
- **Framework**: Built with Vite and React (v19).
- **Styling**: Utilizes Tailwind CSS v4 to achieve a modern, premium aesthetic including glassmorphism and a vibrant dark mode. Custom utility `cn` is used for conditional class merging.
- **Routing**: Client-side routing is handled via `react-router-dom` to provide seamless transitions between the `Home` (Upload), `Processing` (Pipeline Simulation), and `Results` (Detail View) pages.
- **Animations**: Integrated `framer-motion` for dynamic micro-animations (e.g., hover scaling, smooth route transition states, animated progress bar) that elevate the user experience.
- **Components**: Reusable, Shadcn-inspired UI components (`Button`, `Card`, `Progress`) were developed manually using utility classes to ensure a lightweight and non-interactive setup without bloated dependencies.

## Instructions to Run Locally
1. Ensure you have Node.js installed.
2. Clone or extract this project folder.
3. Open a terminal in the project root directory.
4. Run `npm install` to install dependencies.
5. Run `npm run dev` to start the development server.
6. Open your browser and navigate to the localhost URL provided in the terminal (usually `http://localhost:5173`).
