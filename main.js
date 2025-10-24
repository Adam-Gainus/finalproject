import { renderSetupPage } from './ui.js';
import { router } from './router.js';
import { initStats } from './stats.js';

document.addEventListener('DOMContentLoaded', () => {
    initStats();
    router.init();
    renderSetupPage(); 
});