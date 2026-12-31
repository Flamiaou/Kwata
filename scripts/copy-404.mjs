import { copyFileSync } from 'node:fs';

// GitHub Pages sert 404.html pour les URLs propres inconnues (ex. /Kwata/admin).
// En copiant le index.html généré, l'app React démarre et React Router affiche la bonne page.
copyFileSync('dist/index.html', 'dist/404.html');
console.log('dist/404.html créé (fallback SPA GitHub Pages, URLs propres sans #).');
