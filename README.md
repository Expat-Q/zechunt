# ZecHunt

**Live Demo:** https://zechunt.vercel.app  
**Category:** Games & Entertainment (Zcash Build Weekend 2026)  
**Subtitle:** *The Phantom Case — Five cases. Four suspects. One Phantom.*

## 1. Team
- Name: Expat-Q
- Role: Game design, Zcash protocol engineering, narrative design, art direction, and QA *(AI-assisted development with Antigravity under participant direction; all protocol parsers, visibility matrices, deduction logic, and tests were reviewed and verified locally. Transparent Agent Z poses were provided by the team; matching noir backdrops and 4 suspect portraits were generated for this project; Foley audio is procedural Web Audio.)*

## 2. Project Description
- What problem does your project solve?
  Newcomers often assume using Zcash automatically makes every action private, or misunderstand what public observers, recipients, viewing-key auditors, and external APIs can each see. Traditional quizzes are dry and rarely teach real Zcash specifications through hands-on interaction.
- Who is it for?
  Players, students, and developers who want an entertaining noir detective adventure that teaches real Zcash privacy mechanics — with zero wallet installation or real ZEC required.
- How does it work?
  Players partner with **Agent Z** (our expressive 6-state raccoon detective) across **5 connected cases** in Zcash City to collect 4 clues, survive a mid-game terminal interruption from **The Phantom**, and unmask the culprit among **4 original suspects** (Felix the Fox, Bruno the Bear, Mimi the Rabbit, Victor the Raven):
  1. **Case 01 — The Exposed Payment:** Use the signature **"Who Can See What?"** interactive perspective lens (`t→t`, `t→z`, `z→t`, `z→z` across 4 observer perspectives) plus a live `bs58check`/`bech32m` address decoder to catch a transparent leak and collect Clue 1.
  2. **Case 02 — The Overshared Secret:** Use the interactive **Redaction Pen** to scrub PII from a shielded memo while watching live 512-byte UTF-8 and ZIP-321 unpadded base64url encoding update; unlocks Clue 2 and triggers The Phantom's terminal interruption.
  3. **Case 03 — The Forged Invoice:** Run a live multi-recipient **ZIP-321 URI parser** to catch a split-payment skim (`0.04 + 0.01`) hidden behind a matching 0.05 ZEC total; unlocks Clue 3.
  4. **Case 04 — The Ghost Wallet:** Adjust a post-NU7 25-second era **Blockchain Timeline Slider** (sharing ZecRecall's consensus parameters) to recover a skipped restoration window; unlocks Clue 4.
  5. **Case 05 — The Phantom (Final Accusation):** Cross-examine all 4 suspects' alibis, pin at least 2 collected clues contradicting the culprit's alibi, unmask The Phantom, unlock 6 achievement badges, and download a custom PNG Detective Card.

## 3. Zcash Integration
- How does your project use or contribute to Zcash?
  Delivers interactive Zcash privacy education built on genuine client-side protocol validation and an accurate multi-perspective visibility model (`Who Can See What?`), demonstrating public fees, pool-boundary value balances, encrypted memos, ZIP-321 multi-recipient URIs, and post-NU7 scanning.
- Which Zcash tools, libraries or protocols does it use?
  - `bs58check` and `bech32` (`bech32` / `bech32m`) for Transparent (`t1`/`t3`/`tm`), Sapling (`zs1`), and ZIP-316 Unified (`u1`/`utest1`) address validation.
  - Spec-aware **ZIP-321** multi-recipient payment URI parser and builder with strict unpadded base64url memo encoding and 512-byte UTF-8 enforcement.
  - `qrcode.react` for live local ZIP-321 QR code generation.
  - Verified Zcash NU7 (25-second block time) consensus heights for Case 04.
- What information remains private, if applicable?
  The entire game runs locally in the browser with progress saved only in local `localStorage`. No wallet connection, no private keys, no real ZEC, and no external analytics are used. All mystery deductions rely strictly on fictional alibis, voluntary disclosures, and document inconsistencies — never claiming to break Zcash shielded cryptography.
- Who can access this information, if applicable?
  Only the player's local browser. Optional PNG Detective Card downloads are generated locally via HTML5 Canvas without uploading any data.

## 4. Installation
- Prerequisites:
  - Node.js `>= 20.x`
  - npm `>= 10.x`
- Dependencies:
  - Runtime: `next` (14.2.35), `react`, `react-dom`, `framer-motion`, `lucide-react`, `bech32`, `bs58check`, `@noble/hashes`, `qrcode.react`, `zod`, `clsx`, `tailwind-merge`
  - Development & Testing: `typescript`, `tailwindcss`, `vitest`
- Installation steps:
  ```bash
  git clone https://github.com/Expat-Q/zechunt.git
  cd zechunt
  npm install
  ```

## 5. Running the Project
- Configuration requirements:
  None required. Runs 100% locally and offline with zero environment variables.
- Commands to run the project:
  ```bash
  # Development server (http://localhost:3002)
  npm run dev

  # Production build & start (http://localhost:3002)
  npm run build
  npm run start
  ```

## 6. Testing
- Steps to test the project:
  ```bash
  npm test
  npm run typecheck
  ```
- Expected results:
  - `npm test` runs all **12 automated Vitest tests** across 3 suites (`protocol.test.ts`, `phantom.test.ts`, `engine.test.ts`) offline with **12/12 passing**, verifying address checksums, ZIP-321 parsing/memo limits, `Who Can See What?` visibility rules, unique culprit solvability, and innocent-suspect exoneration.
  - `npm run typecheck` exits with code `0` and zero TypeScript errors.

## 7. Project Limitations
- Incomplete features:
  - Cases use deterministic checksum-valid fictional addresses and clearly labeled educational simulations rather than live mainnet/testnet broadcasts so judges can complete all 5 cases in under 3 minutes with zero wallet setup.
- Known issues:
  - Local scores, ranks, and achievement badges are stored in browser `localStorage` and are not cryptographically attested or tamper-proof.
  - Unified Address payloads in fictional case fixtures use valid Bech32m encoding with Orchard typecode markers for educational inspection rather than spendable mainnet keys.
