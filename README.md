# Meher Bob, portfolio

Nine pastel bands, one per project, run through the whole page. React and Vite, no other runtime libraries.

## Run it

    npm install
    npm run dev

## Put it live

    npm run deploy

This builds the site and pushes it to the `gh-pages` branch, the same as before.

## Change things

| To change | Edit |
| --- | --- |
| Any text, project, job, skill or link | `src/data.js` |
| Light and dark mode | `src/ui/Cord.jsx`, colours in `src/site.css` |
| Résumé | replace `public/Bob_Meher_Resume.pdf`, keeping the name |
| Photo | replace `public/meher-cutout.webp` (transparent background) |
| Project drawings | `src/ui/Visual.jsx` |
| Opening and project wall | `src/ui/Stage.jsx` |
| How the scroll feels | `src/ui/flow.js` |
| A project's demo | the matching file in `src/demos/` |
| Project colours | `colour` and `deep` in `src/data.js` |
| Type and base colours | the top of `src/site.css` |

To add a project, add an entry to `projects` in `src/data.js`, a drawing with the same id in `Visual.jsx`, and a demo listed at the top of `src/views/Project.jsx`.

Old links such as `#/project/kidshield` still work.

Map outlines are from Natural Earth. City data comes from the Match & Go! project.
