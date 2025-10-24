import { renderSetupPage, renderStatsPage } from './ui.js';
import { startGame } from './game.js';

export const router = {
    init() { this.current = 'setup'; }, 
    go(page, data) {
        this.current = page;
        switch(page) {
            case 'setup': renderSetupPage(); break;
            case 'game' : startGame(data); break;
            case 'stats': renderStatsPage(); break;
            default: renderSetupPage();
        }
    }   
};