//import * as speechesData from './speeches.json';

let inputX: number = 0;
let inputY: number = 0;

let playerX: number = 2;
let playerY: number = 2;

const mapSize: number = 5;

let isPaused: boolean = false;
let isWin: boolean = false;

let gameState: "play" | "fight" | "win" = "play";

const enemies: {x: number, y: number}[] = [
	{x: 0, y: 0},
	{x: mapSize - 1, y: 0},
	{x: 0, y: mapSize - 1},
	{x: mapSize - 1, y: mapSize - 1}
];

let corpse: {x: number, y:number}[] = [];

function resetGame(){
	inputX = 0;
	inputY = 0;
	playerX = 2;
	playerY = 2;
	isPaused = false;
	isWin = false;
	gameState = "play";
	corpse = [];
}

window.addEventListener("keydown", function (event) {
	if (gameState === "win" && event.key.toLowerCase() === "r") {
		resetGame();
		return;
	}

	if (event.key === "ArrowUp") {
		inputY = -1;
	} else if (event.key === "ArrowDown") {
		inputY = 1;
	} else if (event.key === "ArrowLeft") {
		inputX = -1;
	} else if (event.key === "ArrowRight") {
		inputX = 1;
	} else if (event.key.toLowerCase() === "p") {
		isPaused = !isPaused;
		//console.log(isPaused ? speechesData.paused : speechesData.unpaused);
	}
});

window.addEventListener("keyup", function (event) {
	if (event.key === "ArrowUp" || event.key === "ArrowDown") {
		inputY = 0;
	} else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
		inputX = 0;
	}
});

function update(){
	let newX = playerX + inputX;
	let newY = playerY + inputY;

	if (newX >= 0 && newX < mapSize){
		playerX = newX;
	}
	if (newY >= 0 && newY < mapSize){
		playerY = newY;
	}

	if (enemies.some(enemy => enemy.x === playerX && enemy.y === playerY)){
		gameState = "fight";
		if (!corpse.some(c => c.x === playerX && c.y === playerY)){
			corpse.push({x: playerX, y:playerY});
		}
	} else {
		if (gameState !== "win") {
			gameState = "play";
		}
	}

	if(corpse.length === enemies.length){
		isWin = true;
		gameState = "win";
		isPaused = true;
	}
}

function render(playerX: number, playerY: number){
	console.clear();
	let game: string = "";
	for (let y = 0; y < mapSize; y++){
		let row: string = "";
		for (let x = 0; x < mapSize; x++){
			if (x === playerX && y === playerY && enemies.some(enemy => enemy.x === x && enemy.y === y)) {
				row += "🤼";
			} else if (x === playerX && y === playerY) {
				row += "😎";
			} else if (corpse.some(corpse => corpse.x === x && corpse.y === y)){
				row += "☠️";
			} else if (enemies.some(enemy => enemy.x === x && enemy.y === y)) {
				row += "🤬";
			} else {
				row += "⬜";
			}
		}
		game += row + "\n";
	}
	console.log(game);

	if (isWin){
		//console.log(speechesData.win);
		//console.log(speechesData.restart);
	}
	if (gameState === "fight"){
		//console.log(speechesData.fight);
	}
}

function gameLoop(){
	if (!isPaused) {
		update();
	}
	render(playerX, playerY);
	setTimeout(gameLoop, 150);
}

function startGame(){
	gameLoop();
}

startGame();
