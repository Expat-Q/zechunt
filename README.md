# ZecHunt — The Phantom Case

**Category:** V — Games & Entertainment (Zcash Build Weekend 2026)  
**Tagline:** *Five cases. Four suspects. One Phantom.*

## 1. Team
- **Name:** Expat-Q
- **Repository:** https://github.com/Expat-Q/zechunt
- **Role:** Game design, Zcash protocol implementation, storytelling, art direction & QA
- **AI Assistance Disclosure:** Built with AI-assisted coding (Antigravity) under the participant's direction; all protocol parsers, checksum validators, visibility matrices, and deduction logic were reviewed and verified locally.
- **Asset Attribution:** Original transparent character poses (`Agent Z`, 6 states) provided by the team; matching noir office/corkboard backdrops and 4 suspect portraits generated for this project; procedural Web Audio Foley & rain ambience authored in `src/lib/game/sound.ts`.

## 2. Project Description
- **What problem does your project solve?**
  Newcomers often assume using Zcash automatically hides everything — or misunderstand what public observers, recipients, viewing-key auditors, and external APIs can each see. Traditional quizzes bore players and rarely use real protocol tooling.
- **Who is it for?**
  Players, students, and developers who want an entertaining noir detective mystery that teaches real Zcash privacy mechanics through hands-on investigation — with zero wallet installation or real ZEC required.
- **How does it work?**
  Partner with **Agent Z** (our expressive 6-state raccoon detective) across **5 connected cases** in Zcash City to collect 4 clues, survive a mid-game interruption from **The Phantom**, and unmask the culprit among **4 original suspects** (Felix the Fox, Bruno the Bear, Mimi the Rabbit, Victor the Raven):
  1. **Case 01 — The Exposed Payment:** Use the signature **"Who Can See What?"** interactive visibility lens (`t→t`, `t→z`, `z→t`, `z→z` across 4 observer perspectives) + live `bs58check`/`bech32m` address decoder to catch a transparent leak and collect Clue 1.
  2. **Case 02 — The Overshared Secret:** Use the interactive redaction pen to scrub PII from a shielded memo while watching live 512-byte UTF-8 and ZIP-321 unpadded base64url encoding update; collect Clue 2.
  3. **Case 03 — The Forged Invoice:** Run a live multi-recipient **ZIP-321 URI parser** to catch a split-payment skim (`0.04 + 0.01`) hidden behind a matching 0.05 ZEC total; collect Clue 3.
  4. **Case 04 — The Ghost Wallet:** Manipulate a post-NU7 25-second era scanning timeline (sharing ZecRecall's consensus parameters) to recover a skipped restoration window; collect Clue 4.
  5. **Case 05 — The Phantom (Final Accusation):** Cross-examine all 4 suspects' alibis, pin at least 2 supporting clues, unmask The Phantom, unlock 6 achievement badges, and download a custom PNG Detective Commendation Card!

## 3. Zcash Integration
- **How does your project use or contribute to Zcash?**
  Teaches accurate Zcash privacy boundaries through interactive **"Who Can See What?"** perspective inspection and real client-side protocol tooling (`bs58check`, `bech32`/`bech32m`, ZIP-321 parser/builder, 512-byte UTF-8 memo validation, NU7 25s multi-era checkpoints).
- **What information remains private, if applicable?**
  100% local browser execution (`localStorage` progress only). No wallet connection, no external tracking, no real funds, and all narrative deductions rely strictly on fictional alibis and document inconsistencies — never claiming to defeat Zcash shielded cryptography.

## 4. Installation
```bash
cd zechunt
npm install
```

## 5. Running the Project
```bash
npm run dev      # http://localhost:3002
npm run build && npm run start
```

## 6. Testing
```bash
npm test
npm run typecheck
```
All 12 automated Vitest tests across 3 suites (`protocol.test.ts`, `phantom.test.ts`, `engine.test.ts`) pass offline, proving protocol accuracy, unique mystery solvability, and innocent-suspect exoneration.

## 7. Project Limitations
- All cases use deterministic checksum-valid fictional addresses and clearly labeled educational simulations rather than live mainnet/testnet broadcasts so judges can play all 5 cases in <3 minutes with zero setup.
- Local scores and achievements are stored in `localStorage` and are not cryptographically attested.
