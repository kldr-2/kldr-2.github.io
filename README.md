# kldr2 — Portfolio

[![View Live Site](https://img.shields.io/badge/View_Live_Site-05070F?style=for-the-badge&logo=vercel&logoColor=white)](https://kldr-2.github.io)

Personal portfolio of Dylan Zandbergen, software engineer focused on AI and data.
Each letter of the KLDR2 sign opens a project.

Plain HTML, CSS and JavaScript, with no build step and no dependencies.

## Structure

```
index.html            Page markup (front page, sign, project view)
assets/
  favicon.svg         Site icon
css/
  base.css            Design tokens and base styles
  stage.css           The neon sign stage
  project.css         Project page layout
  motion.css          Animations and reduced-motion handling
  home-screens.css    Sky and basement home screens
  front.css           Front page (storm scene and intro)
  contact.css         Contact pop-up
js/
  content.js          Project data: edit this to add or change projects
  camera.js           Logo camera and zoom transitions
  project-view.js     Project page rendering and staircase
  home-screens.js     Sky, neon and basement home screens
  router.js           Hash-based routing (#k, #l, ...)
  wiring.js           Input handling and letter hit areas
  front.js            Front page animation and startup
  contact.js          Contact pop-up (opens the visitor's email app)
```

The scripts are classic `defer` scripts that share one global scope, so they
must stay in the order listed in `index.html`.

## Adding a project

Fill in the letter's entry in `js/content.js` with a `title`, `lead`, optional
`steps`, `facts` and `link`.

## Running locally

Open `index.html` in a browser, or serve the folder with any static server:

```
npx serve .
```
