/* ==========================================================================
   A. Content: one entry per letter. Add a project by filling in its entry.
   Letters appear in ORDER below, because integer-like keys such as '2' would
   otherwise sort first.
   ========================================================================== */
const SOON = { title: 'Coming soon', lead: 'This letter is lit and waiting for a project. Try another one in the meantime.', steps: [] };

const ORDER = ['k', 'l', 'd', 'r', '2'];

const PROJECTS = {
  k:  { letter: 'K', color: '#A535FF',
        eyebrow: 'AI engineer', title: 'Dylan Zandbergen', label: 'About',
        lead: 'Software engineering student specialising in AI and data. I train machine-learning models and build the software that puts them to work.', steps: [],
        /* the front page has its own intro (the story behind the name) and its own short list of facts */
        front: { title: 'About & toolkit', lead: 'Who I am, what I build with, and how to reach me.',
                 intro: 'A software engineering student focused on AI and data. kldr2 is my online handle, short for kelder, the Dutch word for basement.',
                 facts: [['Focus', 'Software engineering, AI and data-driven business'], ['Minor', 'Digital forensics'], ['Spoken', 'Dutch (native), English (C1)']] },
        facts: [['Currently', 'Working on an AI model for Waternet that predicts polder water balance'],
                ['Focus', 'AI engineering, machine learning and data-driven software'],
                ['Minor', 'Digital forensics']],
        /* shown as more rows of the same table; each tool: [shown name, Wikipedia article title] */
        toolkit: [
          ['AI & data', [['Machine learning'], ['Data analysis'], ['Predictive modelling', 'Predictive modelling']]],
          ['Languages', [['Python', 'Python (programming language)'], ['JavaScript'], ['TypeScript'], ['Java', 'Java (programming language)'], ['GDScript', 'Godot (game engine)'], ['HTML'], ['CSS']]],
          ['Frameworks', [['Vue.js'], ['Godot 4', 'Godot (game engine)']]],
          ['Tools', [['Docker', 'Docker (software)'], ['npm']]],
        ],
        contact: true },
  l:  { letter: 'L', color: '#18DE97',
        title: 'LoopBooth', lead: 'A collaborative, browser-based dubbing studio.', link: 'https://loopbooth.ai.studio',
        steps: ['Split videos into lines', 'Assign takes', 'Export finished dubs'] },
  d:  { letter: 'D', color: '#F59316',  ...SOON },
  r:  { letter: 'R', color: '#129FF7', ...SOON },
  '2': { letter: '2', color: '#F3EFE7',
         title: 'Other projects', lead: 'Client work, school projects and smaller builds outside the main letters.', steps: [],
         projects: [
           { name: 'Polder water balance model', for: 'Waternet, school project (in progress)',
             text: 'Training an AI model for Waternet, the Amsterdam water authority, that predicts the water balance of its polders.' },
           { name: 'Liquid Glass Gallery', for: 'Barnabas Juhasz, Hungarian painter',
             text: 'A visually immersive, single-page portfolio website for an artist painter, built around a custom "Liquid Glass" aesthetic.',
             link: 'https://kldr-2.github.io/BAJU-Liquid-Glass/' },
         ] },
};
