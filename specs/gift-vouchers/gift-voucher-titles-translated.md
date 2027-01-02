# Gift voucher titles in the translation catalogue

| Field | Value |
|---|---|
| **Status** | Implemented |
| **Split with** | `guestFlow`: rules 1-5 |
| **Branch** | `feature/gift-voucher-titles-english` |
| **Created** | 2026-12-04 |
| **Author** | Adrien |
| **Related PR** | (link once opened) |

---

## 1. Context

On the English gift voucher page of the site (`/en/gift-voucher/`), the three vouchers on sale keep their
French names: « Bain nordique en journée », « Bain nordique sous les étoiles », « Bon cadeau ». Everything
around them is already English (« Sessions », « Stays », « Amount of your choice », the session details).

A campaign title is the operator's own text, typed in the back-office. Since 2026-09-25 the operator's
short labels are translated in **one CSV file** (Réglages → Système → Traductions,
`specs/site/translation-catalogue.md`), never in « (anglais) » fields of the screens. But the catalogue
only collects core tables (options, categories, resources): a plugin has no way to put its own labels
in it, so the campaign titles of the `gift-vouchers` plugin cannot be translated anywhere.

## 2. Goal

The English site shows the English name of each gift voucher, translated in the same CSV file as every
other label — by giving plugins a way to declare their own translatable labels to the catalogue.

## 3. Functional rules

### 3.B Gift voucher titles

6. **The `gift-vouchers` plugin declares its campaign titles**: every campaign that is not a one-shot
   (`oneShot = 0`), whatever its state (draft, on sale, closed), with a non-empty title. Kind
   `gift-vouchers.campaign.title`, label `Bon cadeau · nom`.
7. **Every public answer of `/public/v1/gift-vouchers/**` asked in English names a campaign by its English
   title** when the catalogue has one, and by its French title otherwise (translation-catalogue rule 14:
   never an empty label, never a key). Concretely: `GET /offer` (each `campaigns[].title`), the
   amount line of a lodging voucher priced by `POST /offer/price` (its label is the campaign title), and
   the order status `GET /orders/:id` (`voucher.title`, the « Merci » screen). The content lines of an
   issued voucher (`contentLines`, frozen in French at the sale like the PDF) are not translated.
   A French answer is unchanged and does not read the catalogue.
8. **Only the title shown by the site is translated.** The voucher itself — its card back (preview and
   PDF), its e-mail, the back-office, the books — keeps the French title (see §8).

### 3.C Filling the translations

9. **No default is invented.** The three current titles start untranslated; after the release is
   installed, Claude imports them with the production Claude account (owner decision of 2026-12-04):
   « Bain nordique en journée » → « Nordic bath by day », « Bain nordique sous les étoiles » → « Nordic bath
   under the stars », « Bon cadeau » → « Gift voucher ». The operator can correct them in the CSV like any
   other row.

   > **Sans test** — a one-off data import done in production after the release is installed; nothing in the code to run.

## 4. Architecture

### 4.1 Server side (`server/src/`)

| Layer | File | T/C | Responsibility in this change |
|---|---|---|---|
| `server/src/plugins/gift-vouchers/` | `server/src/plugins/gift-vouchers/index.js` | T | Declares the campaign-title source (rule 6). |
| `server/src/plugins/gift-vouchers/` | `server/src/plugins/gift-vouchers/translationKeys.js` | C | `campaignTitleKey(id)`, `KIND`, `KIND_LABEL` — the one place that spells the key, shared by the source and the controller. |
| `server/src/plugins/gift-vouchers/models/` | `server/src/plugins/gift-vouchers/models/campaignsModel.js` | T | `titles()` — `id, title` of the non-one-shot campaigns, for the source. |
| `server/src/plugins/gift-vouchers/controllers/` | `server/src/plugins/gift-vouchers/controllers/publicOrdersController.js` | T | English answers: campaign titles through `names('en').label(...)` (rule 7). |
| `server/src/plugins/gift-vouchers/` | `server/src/plugins/gift-vouchers/manifest.json` | T | Version 1.16.0, `"sdk": "^2.58.0"`, French changelog line + « Demande le SDK 2.58.0 de GuestFlow. ». |

## 5. Data model

See the other half.

## 6. UI / UX

See the other half.

## 7. Test plan

### Server unit tests
- [x] `plugins/gift-vouchers/tests/gift-voucher-titles-translated.unit.test.js` (5 tests) — rules 6–8: one-shot campaigns excluded,
      renamed campaign flagged « à revérifier », `/offer?lang=en` English title when translated and French
      otherwise, French answer unchanged, the amount line of `/offer/price`, the order status, the PDF/mail title stays French.

## 8. Out of scope

See the other half.

## 9. Open questions

See the other half.
