# Learn Qualitative Research by Doing

An interactive textbook in 28 chapters that takes you from first principles to advanced understanding of qualitative research: designing, conducting, analyzing and writing it up. It is a sibling of the *Learn Statistics* and *Learn Psychometrics by Doing* sites and works the same way.

| Part | Chapters | Topics |
|---|---|---|
| 1. The design of qualitative research | 1.1–1.5 | What qualitative research is, types of qualitative research, case study, problem and theoretical framework, sampling and saturation |
| 2. Collecting qualitative data | 2.1–2.4 | Interview questions, the interview guide and conducting interviews, observation and field notes, documents and artifacts |
| 3. Analyzing and reporting | 3.1–3.4 | Coding and categories, from categories to theory, validity, reliability and trustworthiness, ethics |
| 4. Writing it up | 4.1–4.2 | Writing the qualitative report, the methodology section |
| 5. The research process in depth | 5.1–5.13 | Epistemology and ontology, theoretical perspectives, choosing a methodology, grounded theory, phenomenology, narrative, critical and participatory approaches, methods beyond the interview, thematic analysis, reflexivity, representation and arts-based inquiry, mixed methods, current trends in education, and putting it all together in a coherent study |

Each chapter is laid out like the companion books (a Jupyter Book–style interface): plain-English explanations, numbered sections, diagrams, qualitative data displays (codebooks, case-by-category matrices, joint displays), a **worked example in every section**, "Watch out" and "Remember" boxes, links to **simulations** where you learn by doing, an "Apply it to your study" exercise, a summary with further reading, a memory check, and a quiz ("Test yourself"). The content is entirely qualitative: there is no statistics or coding. Parts 1–4 follow the structure of Sharan Merriam's *Qualitative Research: A Guide to Design and Implementation* (2009); Part 5 goes beyond it.

## Files

- Home page: `index.html`; chapters: `chapters/`; figures: `figures/`; search index: `search.json`
- Chapter sources: `book/src/*.Rmd` (text, R code, worked examples), `book/src/*.extra.yml` (key terms, memory check, quiz); diagram helpers in `book/src/_helpers.R`
- Build: `python3 book/make_extras.py && python3 book/build.py` (all chapters) or `python3 book/build.py 3.1` (one chapter). R (knitr and ggplot2) is used only behind the scenes to draw the diagrams; the build also needs pandoc and Node (KaTeX in `book/node_modules`; run `npm install` in `book/`).
- Interactive lessons with the simulations: `lessons/` (linked from every chapter)
- Case study: `case-study.html`; research notebook: `notebook.html` (exports Markdown; backup/restore JSON)

Progress is stored in the browser under keys starting with `qk-`, separate from the other sites.

All chapter text, the Puentes study and its participants are original and invented for teaching. Book references are cited, not reproduced.

## Publish with GitHub Pages

Settings → Pages → Source: *Deploy from a branch* → Branch: `main`, folder `/ (root)`. The site is at `https://josezarate408.github.io/Qualitative_Knowledge-/`.
