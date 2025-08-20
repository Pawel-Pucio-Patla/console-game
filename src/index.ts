import speechesData from "./speeches.js";

let playerX: number = 2;
let playerY: number = 2;

const mapSize: number = 5;

let isPaused: boolean = false;
let isWin: boolean = false;

let gameState: "play" | "fight" | "win" = "play";

let commandBuffer: string[] = [];

type Enemy = { x: number, y: number, state: "LIVE" | "DEAD" };

let enemies: Enemy[] = [
	{ x: 0, y: 0, state: "LIVE" },
	{ x: mapSize - 1, y: 0, state: "LIVE" },
	{ x: 0, y: mapSize - 1, state: "LIVE" },
	{ x: mapSize - 1, y: mapSize - 1, state: "LIVE" }
];

function resetGame(){
	playerX = 2;
	playerY = 2;
	isPaused = false;
	isWin = false;
	gameState = "play";
	commandBuffer = [];
	enemies.forEach(e => e.state = "LIVE");
}

window.addEventListener("keydown", function (event) {
	if (gameState === "win" && event.key === "r") {
		resetGame();
		return;
	}
	if (event.key === "p"){
		isPaused = !isPaused;
		return;
	}
	if (isPaused) return;

	switch (event.key){
		case "ArrowUp": commandBuffer.push("moveUp"); break;
		case "ArrowDown": commandBuffer.push("moveDown"); break;
		case "ArrowLeft": commandBuffer.push("moveLeft"); break;
		case "ArrowRight": commandBuffer.push("moveRight"); break;
		case "f": case "F": commandBuffer.push("fight"); break;
	}
});

function update(){
	const command = commandBuffer.shift();

	if(command === "fight"){
		const enemy = enemies.find(e => e.x === playerX && e.y === playerY && e.state === "LIVE");
		if (enemy){
			enemy.state = "DEAD";
			gameState = "fight";
		}
	}

	if(command && command !== "fight"){
		gameState = "play";

		let newX = playerX;
		let newY = playerY;

		if (command === "moveUp") newY--;
		if (command === "moveDown") newY++;
		if (command === "moveRight") newX++;
		if (command === "moveLeft") newX--;

		if (newX >= 0 && newX < mapSize) {
			playerX = newX;
		}
		if (newY >= 0 && newY < mapSize) {
			playerY = newY;
		}
	}

	if (enemies.every(e => e.state === "DEAD")){
		isWin = true;
		gameState = "win";
		isPaused = true;
	}
}

function buildMap(): string[][] {
	return Array.from({ length: mapSize }, () => Array(mapSize).fill("⬜"));
}

function addPlayer(grid: string[][], x: number, y: number, standingOnEnemy: boolean){
	grid[y][x] = standingOnEnemy ? "🤼" : "😎";
}

function addEnemies(grid: string[][], enemies: Enemy[], playerX: number, playerY: number){
	for (const e of enemies){
		if (e.state === "LIVE" && !(e.x === playerX && e.y === playerY)){
			grid[e.y][e.x] = "🤬";
		}
		if (e.state === "DEAD"){
			grid[e.y][e.x] = "☠️";
		}
	}
}

function render(){
	console.clear();

	let grid = buildMap();

	addEnemies(grid, enemies, playerX, playerY);
	const standingOnEnemy = enemies.some(e => e.x === playerX && e.y === playerY && e.state === "LIVE");
	addPlayer(grid, playerX, playerY, standingOnEnemy);

	let game = grid.map(row => row.join("")).join("\n");
	console.log(game);

	if (isWin){
		console.log(speechesData.win);
		console.log(speechesData.restart);
	}
	if (gameState === "fight"){
		console.log(speechesData.fight);
	}
}

function gameLoop(){
	if (!isPaused) {
		update();
		render();
	}
	setTimeout(gameLoop, 150);
}

function startGame(){
	gameLoop();
}

startGame();
