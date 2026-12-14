/* ==========================================================================
   A. Content: one entry per letter. Add a project by filling in its entry.
   Letters appear in ORDER below, because integer-like keys such as '2' would
   otherwise sort first.
   ========================================================================== */
const SOON = { title: 'Coming soon', lead: 'This letter is lit and waiting for a project. Try another one in the meantime.', steps: [] };

const ORDER = ['k', 'l', 'd', 'r', '2'];

const PROJECTS = {
  k:  { letter: 'K', color: '#A535FF',
        title: 'kldr2', label: 'About', lead: 'A software engineering student focused on AI and data. kldr2 is my online handle, short for kelder, the Dutch word for basement, which is why this sign has stairs. Every letter is a project.', steps: [],
        facts: [['Focus', 'Software engineering, AI and data-driven business'], ['Minor', 'Digital forensics'], ['Languages', 'Dutch (native), English (C1)'], ['Approach', 'Analytical, curious, a team player, always after structural, inventive IT solutions']] },
  l:  { letter: 'L', color: '#18DE97',
        title: 'LoopBooth', lead: 'A collaborative, browser-based dubbing studio.', link: 'https://loopbooth.ai.studio',
        steps: ['Split videos into lines', 'Assign takes', 'Export finished dubs'] },
  d:  { letter: 'D', color: '#F59316',  ...SOON },
  r:  { letter: 'R', color: '#129FF7', ...SOON },
  '2': { letter: '2', color: '#F3EFE7',
         title: 'Other projects', lead: 'Smaller builds and client work outside the main letters.', steps: [],
         projects: [
           { name: 'Liquid Glass Gallery', for: 'Barnabas Juhasz, Hungarian painter',
             text: 'A visually immersive, single-page portfolio website for an artist painter, built around a custom "Liquid Glass" aesthetic.',
             link: 'https://kldr-2.github.io/BAJU-Liquid-Glass/' },
         ] },
};
