# ✦ Tijori — Modern Family Wallet & Card Vault

**A high-performance, offline-first personal finance and credit card management app built with Next.js App Router, React 19, and Tailwind CSS 4. Features zero-knowledge client-side encryption and a real-time Gemini AI card advisor.**

[![Live Site](https://img.shields.io/badge/🚀_Live_Site-mytijori.vercel.app-6c63ff?style=for-the-badge&logo=vercel&logoColor=white)](https://mytijori.vercel.app/)
[![Next.js](https://img.shields.io/badge/Next.js-16.2.6-black?style=for-the-badge&logo=next.js)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-blue?style=for-the-badge&logo=react)](https://react.dev)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com)
[![Dexie](https://img.shields.io/badge/Database-Dexie.js-007acc?style=for-the-badge&logo=indexeddb&logoColor=white)](https://dexie.org)

---

[![Home Page](public/screenshots/desktop.jpg)](https://mytijori.vercel.app/)

*Home: one door for each person, with their cards behind it*

---

## 📋 Table of Contents

- [Live URLs](#-live-urls)
- [Screenshots](#-screenshots)
- [Tech Stack](#-tech-stack)
- [Architecture Overview](#-architecture-overview)
- [Cryptographic & Security Workflows](#-cryptographic--security-workflows)
- [Project Structure](#-project-structure)
- [Pages & Screens](#-pages--screens)
- [Database Schema](#-database-schema)
- [Key Features](#-key-features)
- [Environment Variables](#-environment-variables)
- [Getting Started](#-getting-started)
- [Design System](#-design-system)

---

## 🌐 Live URLs

| Platform | URL | Purpose |
|-------------|-----|---------|
| 🟢 **Vercel Production** | [mytijori.vercel.app](https://mytijori.vercel.app/) | Live production vault app |
| 🟡 **Vercel Development** | [tijorimein.vercel.app](https://tijorimein.vercel.app/) | Active development & staging environment |

---

## 📸 Screenshots

### 💻 Laptop
![Home on a laptop](public/screenshots/desktop.jpg)

### 📱 Phone
<img src="public/screenshots/mobile.jpg" alt="Home on a phone" width="320">

---

## 🛠️ Tech Stack

### Core Framework

| Technology | Version | Role |
|------------|---------|------|
| [Next.js](https://nextjs.org) | `16.2.6` | React Framework (App Router) |
| [React](https://react.dev) | `19.2.4` | UI Library |
| TypeScript | `5.x` | Strict typing and schema integrity |

### Styling & Animations

| Technology | Version | Role |
|------------|---------|------|
| [Tailwind CSS](https://tailwindcss.com) | `4.0.0` | Utility-first styling framework |
| [Framer Motion](https://www.framer.com/motion/) | `12.38.0` | Sheets, notices and the lock screen doors |
| Google Fonts | — | `Anek Latin` for all text |

### Database & State Management

| Technology | Version | Role |
|------------|---------|------|
| [Dexie.js](https://dexie.org) | `4.4.2` | Minimalistic IndexedDB wrapper for local database storage |
| [Zustand](https://zustand-demo.pmnd.rs/) | `5.0.13` | High-performance client-side global state store |
| Dexie Encrypted | `2.0.0` | local database schema encryption hooks |

### Security & AI

| Technology | Version | Role |
|------------|---------|------|
| [Web Crypto API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API) | Native | Client-side PBKDF2 key derivation and AES-GCM 256-bit encryption |
| [@google/genai](https://github.com/google/generative-ai-js) | `2.4.0` | Server-side Gemini API client supporting real-time streaming and Google search grounding |
| React Markdown | `10.1.0` | Renders streamable markdown responses |

---

## 🏗️ Architecture Overview

```
                        ┌────────────────────────────────────────┐
                        │             Client Browser             │
                        │   (PWA Standalone Mode / Offline First)│
                        └───────────────────┬────────────────────┘
                                            │
                             User Interaction / Form Actions
                                            ▼
                        ┌────────────────────────────────────────┐
                        │             Zustand Stores             │
                        │      (cardStore, pinStore, uiStore)    │
                        └───────────┬────────────────┬───────────┘
                                    │                │
            Save Sensitive Data     │                │ Query AI Adviser
            (Encrypted via          │                │ (Fetch API Request)
            Web Crypto AES-GCM)     │                │
                                    ▼                ▼
                        ┌───────────┴────┐   ┌───────┴───────────┐
                        │    IndexedDB   │   │   Next.js API     │
                        │  (Dexie Local) │   │   (/api/chat)     │
                        └────────────────┘   └───────┬───────────┘
                                                     │
                                                     │ Streaming Response via
                                                     │ Gemini 2.5 Flash + Search
                                                     ▼
                                             ┌───────────────┐
                                             │  Google AI    │
                                             │  Gemini API   │
                                             └───────────────┘
```

### Key Architectural Decisions

- **Offline-First Storage**: User wallets are kept exclusively on their device inside IndexedDB via Dexie. No remote cloud database is used.
- **Zero-Knowledge Security**: AES-GCM encryption key is derived directly from the user's master PIN using PBKDF2 on their browser. Card numbers and CVVs are never sent with an advisor question. The one exception is scanning a card, which sends the photo to Google Gemini to be read.
- **Streamed AI Advisor Responses**: Next.js route handler hosts the Gemini integration securely. It streams recommendations to the client browser in real time while leveraging Google Search to check live devaluations and terms.
- **PWA Capabilities**: App includes a custom service worker registrar and manifest file, providing immediate installability and offline caching capability.

---

## 🔐 Cryptographic & Security Workflows

To ensure client-side isolation, data processes follow strict cryptographic flows managed in [crypto.ts](file:///Users/priyanshugupta/Coding-filles/next/family-wallet/store/crypto.ts):

### 1. Key Derivation from PIN
1. User supplies their 6-digit Master PIN.
2. A 16-byte random salt is generated (or fetched from `localStorage`).
3. PBKDF2 with **310,000 iterations** and **SHA-256** derives a 256-bit AES-GCM encryption key.
4. An independent verification hash of the PIN is computed using `SHA-256` and saved in `localStorage` under `pin_hash`.
5. The active derived `CryptoKey` is exported to Base64 and cached in `sessionStorage` (`crypto_key`) to avoid reprompting the user on page refresh.

### 2. Client-Side Record Encryption
1. Sensitive fields (`number`, `cvv`, `holder`, and `notes`) are encrypted before database insertion.
2. Since IndexedDB transactions auto-commit on microtask breaks, async encryption is completed in the store layer in [cardStore.ts](file:///Users/priyanshugupta/Coding-filles/next/family-wallet/store/cardStore.ts) before initiating Dexie DB operations.
3. Every encryption uses a unique, random 12-byte initialization vector (IV) producing standard `IV:Ciphertext` base64 strings.
4. A regex check (`looksEncrypted`) prevents double-encryption during record edits.

### 3. Password-Protected Backup Export
1. User provides a separate backup password.
2. A salt and IV are randomly generated.
3. PBKDF2 with **100,000 iterations** derives a 256-bit AES-GCM backup key from the password.
4. The application reads all cards, decrypts them with the session master key, and encrypts the plaintext payload using the backup key.
5. The payload is written to a JSON file containing metadata, salt, IV, and ciphertext.

---

## 📁 Project Structure

```
family-wallet/
├── app/
│   ├── api/
│   │   ├── chat/
│   │   │   └── route.ts          # Server-side Gemini AI Chat Streaming endpoint
│   │   └── scan/
│   │       └── route.ts          # Optional scanner integration route
│   ├── globals.css               # Colours, shared component styles and Tailwind setup
│   ├── icon.svg                  # Application favicon
│   ├── layout.tsx                # Root layout: font, theme and app metadata
│   ├── manifest.ts               # Progressive Web App (PWA) configuration
│   └── page.tsx                  # App shell: first launch, lock screen or the tabs
│
├── components/
│   ├── bills/                    # Bill rows and marking a bill as paid
│   ├── cards/                    # Card face, details sheet, add/edit form, read-aloud view
│   ├── layout/                   # Header, and the tabs (bottom on a phone, side on a laptop)
│   ├── onboarding/Welcome.tsx    # First launch: choose who is in the family
│   ├── pin/                      # Lock screen, PIN setup and PIN change
│   ├── pwa/                      # Service worker registration
│   ├── screens/                  # Home, Person, Cards, Ask (Which card), Money, Family
│   ├── settings/                 # Backup, restore and family member sheets
│   └── ui/                       # Logo, figure, icons, sheet, chips, notices
│
├── lib/
│   ├── backup.ts                 # Reading and saving backup files
│   ├── bills.ts                  # When bills are due and whether they are paid
│   ├── cardUtils.ts              # Networks, number formatting, expiry, clipboard
│   ├── constants.ts              # Banks and card styles
│   ├── occasions.ts              # Picks a card from its saved benefits
│   └── people.ts                 # Joins family members to their cards
│
├── store/
│   ├── cardStore.ts              # CRUD handlers managing card states and db updates
│   ├── crypto.ts                 # Low level Web Crypto encrypt/decrypt and base64 exporters
│   ├── db.ts                     # Dexie instance mapping local Tables & upgrade schemas
│   ├── familyStore.ts            # Member states linking user relations to cards
│   ├── pinStore.ts               # Setup, verify, lock timer, and cryptokey storage
│   ├── prefsStore.ts             # Theme, text size and family name
│   └── uiStore.ts                # Current tab, open sheet and notices
│
├── next.config.ts                # Next.js configurations
├── tailwind.config.js            # Tailwind structure rules
├── tsconfig.json                 # Strict TypeScript configurations
└── package.json                  # Dependencies scripts references
```

---

## 🗺️ Pages & Screens

| Route / Screen | Mode | Description |
|-------|------|-------------|
| `/` | Client-Side Page | Root entry point for first launch, the lock screen and the app |
| `HomeScreen` | Tab | A door for each person, the next bill, and pinned cards |
| `PersonScreen` | Behind a door | One person's cards and bills |
| `CardsScreen` | Tab | Every card, with search, sort and filters |
| `AskScreen` | Tab ("Which card") | The best card for a purchase from saved benefits, plus the AI advisor |
| `MoneyScreen` | Tab | Bills to pay by person, limits used, points and cards running out |
| `FamilyScreen` | Header button | Family members, appearance, PIN, backup and erase |
| `/api/chat` | Server API Route | Streaming REST endpoint using Google GenAI to handle AI messages server-side |

---

## 🗄️ Database Schema

The IndexedDB database is handled locally via [db.ts](file:///Users/priyanshugupta/Coding-filles/next/family-wallet/store/db.ts):

### `cards` Table

| Field | Type | Description |
|--------|------|-------------|
| `id` | `String` | Unique random UUID |
| `bank` | `String` | Card provider bank name (indexed) |
| `variant` | `String` | Card tier/product variant |
| `type` | `String` | Category value (`Credit` or `Debit`, indexed) |
| `number` | `String (Encrypted)` | 16-digit credit card number |
| `expiry` | `String` | Date string (MM/YY) |
| `cvv` | `String (Encrypted)` | 3-digit CVV number |
| `holder` | `String (Encrypted)` | Full name printed on card |
| `network` | `String` | Issuer network brand (`Visa`, `Mastercard`, `Amex`, `RuPay`, indexed) |
| `color` | `String` | Bank name or saved card style |
| `limit` | `Number (Optional)` | Card total credit limit |
| `usedCredit` | `Number (Optional)` | Card currently utilized balance |
| `dueDateDay` | `Number (Optional)` | Numeric day of month for bill payment (1 - 31) |
| `isPinned` | `Boolean (Optional)` | Flag indicating card is pinned to home |
| `paidBill` | `String (Optional)` | Due date (YYYY-MM-DD) of the last bill marked as paid |
| `rewardPoints` | `Number (Optional)` | Points balance accumulated on card |
| `pointValue` | `Number (Optional)` | Calculated cash value per point |
| `notes` | `String (Encrypted)` | User security details or benefits |
| `benefits` | `String[]` | List of manual perks added to the card |
| `addedAt` | `Number` | Creation timestamp |

### `family` Table

| Field | Type | Description |
|--------|------|-------------|
| `id` | `String` | Unique random UUID |
| `name` | `String` | Member display name (indexed) |
| `relation` | `String` | Relation type label (`Self`, `Spouse`, `Father`, `Mother`, etc., indexed) |
| `color` | `String` | Hex color tag matching member components |
| `addedAt` | `Number` | Creation timestamp |

---

## 🚀 Key Features

- **Master PIN Security System**: 3-strike lockout blocks (5 minutes) and configurable auto-lock timeout intervals.
- **A Door for Each Person**: Everyone has their own colour and door, with their cards behind it.
- **Which Card**: Suggests the best card for groceries, petrol, travel and more from the benefits saved on each card. Works offline.
- **Read Out**: Shows a card number in large digits, four at a time, for reading over the phone.
- **AI Card Advisor**: Leverages **Gemini 2.5 Flash** with Google Search Grounding to evaluate real-time bank deals, benefit changes, and lounge regulations.
- **Credit alerts**: Shows the next bill, cards over 75% of their limit, and cards that have expired or soon will. Bills can be marked as paid.
- **30-Second Clipboard Autoclear**: When copying card details or CVVs, clipboard content automatically wipes after 30 seconds for protection.
- **Encrypted Data Portability**: Full data migration using secure, password-protected JSON backup files.

---

## 🔑 Environment Variables

To run the AI advisor, create a `.env.local` file in the root folder:

```bash
# Gemini API Key (required for AI Card Advisor)
# Get your key at: https://aistudio.google.com/apikey
# IMPORTANT: Do NOT use NEXT_PUBLIC_ prefix — this key must stay server-side only
GEMINI_API_KEY=your_api_key_here
```

---

## 💻 Getting Started

### Prerequisites

- Node.js `>= 20.0`
- [Bun](https://bun.sh) (recommended) or npm

### Installation

```bash
# Clone the repository
git clone https://github.com/Priyanshu0007/family-wallet.git
cd family-wallet

# Install dependencies
bun install
# or
npm install

# Run the development server with Next.js Turbopack
bun dev
# or
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) on your PWA-supported mobile browser or desktop browser to explore the vault app.

---

## 🎨 Design System

- **Colour**: White with plum (`#421238`) and gold (`#f3b73b`). Each family member has a colour of their own. Light, dark, or the same as the phone.
- **Logo**: A family of keyholes. The same figure stands for each person throughout the app.
- **Typography**: `Anek Latin` throughout, with an option for bigger text.
- **Layout**: Tabs along the bottom on a phone, and down the side from `768px`.
- **Motion**: Doors open into a person's page. Animations follow the device's reduced motion setting.

---

**Built with ♥ by [Priyanshu Gupta](https://priyanshu0007.vercel.app)**

[![GitHub](https://img.shields.io/badge/GitHub-Priyanshu0007-181717?style=flat-square&logo=github)](https://github.com/Priyanshu0007)
[![Portfolio](https://img.shields.io/badge/Portfolio-Live-22c55e?style=flat-square&logo=vercel)](https://priyanshu0007.vercel.app)
