# Online Resume Builder

## Live site and project report

- [Open the live Vercel website](https://online-resume-builder-sand.vercel.app/)
- [Download the Word project report](./docs/Online%20Resume%20Builder.docx?raw=true)

Build and preview a résumé with three templates, PDF printing, private ATS suggestions for text and selectable PDFs, draft backups, and keyword comparison.

[Open the GitHub Pages preview](https://technovalabsx.github.io/Online-Resume-Builder/)

## Modules and functionality

- **Résumé editor:** Personal details, education, skills, projects, certifications, achievements, and languages.
- **Templates and print:** Visual layout chooser, live preview, and browser Print/Save as PDF.
- **Review and drafts:** Local ATS rule-based recommendations for pasted text, supported text files, or selectable PDFs, optional ready browser AI, job keyword comparison, and draft import/export.

## Stack and tools

- HTML5 (page structure), CSS3 (responsive design), and vanilla JavaScript (behavior).
- Browser DOM, native Print, localStorage and JSON drafts, optional on-device browser LanguageModel API.
- GitHub for source control and GitHub Pages for this preview. No package installation or build is needed for the main frontend.

## Source files

| File | Purpose |
| --- | --- |
| `index.html` | Page structure and accessible controls |
| `style.css` | Layout, component styles, and responsive rules |
| `script.js` | Input handling, user interface logic, and feature modules |

## Functions and classes

| Key function | Responsibility |
| --- | --- |
| `generateResume()` | Builds preview output from entered fields. |
| `updateLink()` | Shows validated HTTP(S) profile links. |
| `resumeTextFindings()` | Builds actionable ATS-oriented text suggestions. |
| `reviewResumeText()` | Connects review inputs with the checklist UI. |
| `capture()` | Collects editable draft values. |
| `validDraft()` | Validates imported draft data. |

**CSS classes:** `.form-section`, `.resume-preview`, `.upload-checker`. **JavaScript:** the main app uses functions and browser events, not custom JavaScript classes.

<details>
<summary>Named functions in script.js</summary>

`escapeHTML()`, `getValue()`, `splitValues()`, `updateEducationNumbers()`, `updateProjectNumbers()`, `updateCertificationNumbers()`, `generateResume()`, `httpLink()`, `updateLink()`, `generateEducationPreview()`, `generateProjectPreview()`, `generateCertificationPreview()`, `clearAiReview()`, `offerAiReview()`, `resumeTextFindings()`, `reviewResumeText()`, `keywords()`, `setMode()`, `capture()`, `validDraft()`, `apply()`, `review()`

</details>

## Flow diagram

```mermaid
flowchart TD
    A["Select a résumé template"] --> B
    B["Enter and validate details"] --> C
    C["Build live preview"] --> D
    D["Print or save as PDF"] --> E
    E["Optionally review résumé text"]
```

## Run locally

1. Clone this repository or use **Code → Download ZIP** and extract it.
2. Open the folder in VS Code. Serve it with a local static server (for example, VS Code Live Server or Python's built-in server if Python is installed).
3. Open the local address in a modern browser; no API key is required for the main frontend.

```bash
git clone https://github.com/TechNovaLabsX/Online-Resume-Builder.git
cd Online-Resume-Builder
python3 -m http.server 8000
```

For the Python command, open `http://localhost:8000`. Python serves the files only; it is not an application backend.

## How to use

1. Choose a layout and enter résumé details. Check the preview and choose Print/Save as PDF.
2. Use ATS Resume Check to paste selectable text or choose a selectable PDF, TXT, Markdown, or HTML file.
3. Use local drafts only on a trusted device; export a backup if needed.

## Scope and data notes

Selectable PDFs are supported up to 5 MB and 20 pages. The pinned PDF.js reader requires an internet connection to load its code; the résumé and extracted text stay in this browser and are not sent to a server. For encrypted, scanned, or Word files, paste the selectable or OCR-extracted text. TXT, Markdown, and HTML uploads are limited to 1 MB. ATS feedback is a heuristic, and the optional browser AI may be unavailable. The older standalone Resume Pro file is retained separately.

Developed by Mr E HEMANATHAN
