import { Game } from './game';

// Initialize the game when the page loads
window.addEventListener('load', () => {
    console.log('Page loaded, initializing game...');
    try {
        const game = new Game('renderCanvas');
        game.start();
        console.log('Game started successfully');
    } catch (error) {
        console.error('Error starting game:', error);
    }
});
