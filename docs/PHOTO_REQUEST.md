# Owner Photography & Visual Evidence Request

While inspecting public media (`https://www.lpu.in/LPUMedia/` carries explicit *"Copyrights © 2026 All Rights Reserved by Lovely Professional University"* notices) and local archives during V3 and V4 (`design/living-intelligence`), no higher-resolution personal, campus, event, or study photographs beyond the verified `463 × 317` portrait (`public/gaurav-portrait.webp`) were found with reuse rights.

Per strict authenticity rules, **no synthetic, stock, or unlicensed external photographs were added** to the public website. Supplying any of the photographs below allows drop-in integration into dedicated existing documentary slots cleanly without breaking layout shifts (`CLS = 0`).

---

## Requested Original Assets

| Slot / Placement | Subject Description | Recommended Min Dimensions & Framing | Lighting & Visual Compatibility | Privacy & Rights Requirement |
| --- | --- | --- | --- | --- |
| **1. High-Res Hero & Contact Portrait (`public/gaurav-portrait.webp`)** | Updated original source export of Gaurav Ojha matching the centered chest-up framing | `>= 926 × 634` (`2x`–`4x` preserving `463 : 317` ratio, chest-up centered at ~43% horizontal) | Neutral or studio charcoal backdrop; crisp facial lighting so WebGL luminance relief (`portraitRelief.ts`) extracts high-resolution contour ridges (`<= 4x` already supported) | Owner-captured original with EXIF stripped |
| **2. University Study Environment (`#about` Engineering Journey)** | Genuine photo from Lovely Professional University campus, engineering lab, or desk workspace | `>= 1200 × 800` (`3:2` or `16:10` landscape) | Natural daylight or moody warm desk lighting compatible with dark obsidian surfaces (`#0a1118`) | Owner-taken photo or written LPU media permission; blur third-party faces/IDs |
| **3. Hackathon & Competition Evidence (`#achievements` Milestones)** | Authentic photo or team screenshot from Adobe University Hackathon finalist round or CipherSchools Tech Synergy contest | `>= 1200 × 750` (`16:10`) | Clear framing of presentation/code/certificate badge without screen glare | Owner consent + written teammate/organizer clearance for any third-party faces |
| **4. WNS Care Foundation Volunteering (`#achievements` Community)** | Classroom teaching or non-sensitive CyberSmart initiative moment | `>= 1200 × 750` (`16:10`) | Documentary warm lighting | **Strict redaction / consent:** Exclude student faces, badges, or sensitive school records per `docs/content-audit.md` |
| **5. Handwritten Architecture Sketches (`/projects/:slug` Case Studies)** | Notebook photos or scans of original state/VPC/ML pipeline sketches (CivicResolve, Mortgage, AWS) | `>= 1600 × 1000` landscape, overhead square lighting | High-contrast pen/paper contrast | Owner-authored sketches; no private keys or credentials written on paper |

## Drop-In Technical Integration Notes
- Hero relief renderer (`src/portraitRelief.ts`) already automatically detects `naturalWidth / 463` up to `4x`, so overwriting `public/gaurav-portrait.webp` with a crisp `1389 × 951` or `1852 × 1268` lossless/high-quality WebP (matching aspect/crop) requires zero shader edits.
- Convert newly provided JPEGs/PNGs to WebP with metadata stripped (`-metadata none`) before committing to `public/`.
