import speechesData from "./speeches.js";

let playerX: number = 2;
let playerY: number = 2;

const mapSize: number = 5;

let isPaused: boolean = false;
let isWin: boolean = false;

let gameState: "play" | "fight" | "win" = "play";

let commandBuffer: string[] = [];
const availableCommands = ["moveUp", "moveDown", "moveLeft", "moveRight", "fight"];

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

const fileInput = document.querySelector<HTMLInputElement>("input[type=file]");

fileInput?.addEventListener("change", async () => {
	const file = fileInput.files?.[0];
	if (!file) return;

	if (file.type === "text/plain") {
		const text = await file.text();
		enqueueCommandsFromText(text);
	} else {
		console.warn("Cannot add this file, please use .txt");
	}
});

function enqueueCommandsFromText(text: string) {
	const regex = new RegExp(availableCommands.join("|").toLowerCase(), "gi");

	let match: any;
	while ((match = regex.exec(text)) !== null) {
		const found = availableCommands.find(cmd => cmd.toLowerCase() === match[0].toLowerCase());
		if (found) {
			commandBuffer.push(found);
		}
	}
}

window.addEventListener("keydown", function (event) {
	if (gameState === "win" && event.key === "r") {
		resetGame();
		return;
	}
	if (event.key === "p") {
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
	let isPlayerOnLiveEnemy = enemies.find(e => e.x === playerX && e.y === playerY && e.state === "LIVE");
	if (command === "fight") {
		const enemy = enemies.find(e => e.x === playerX && e.y === playerY && e.state === "LIVE");
		if (enemy) enemy.state = "DEAD";
	}

	if (command && command !== "fight") {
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

	if (isPlayerOnLiveEnemy) {
		gameState = "fight";
	} else {
		gameState = "play";
	}

	if (enemies.every(e => e.state === "DEAD")) {
		isWin = true;
		gameState = "win";
		isPaused = true;
	}
}

function buildMap(): string[][] {
	return Array.from({ length: mapSize }, () => Array(mapSize).fill("⬜"));
}

function addPlayer(grid: string[][], x: number, y: number){
	grid[y][x] = gameState === "fight" ? "🤼" : "😎";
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
	addPlayer(grid, playerX, playerY);

	let game = grid.map(row => row.join("")).join("\n");
	console.log(game);

	if (isWin){
		console.log(speechesData.win);
		console.log(speechesData.restart);
	}
	if (gameState === "fight") {
		console.log(speechesData.pressFight);
	}
	if (gameState === "play") {
		console.log(speechesData.play);
	}

	console.log("Commands in Q:", commandBuffer);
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
