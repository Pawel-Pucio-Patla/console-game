import speechesData from "./speeches.js";

type GameState = "play" | "fight" | "win";
type Command =  "moveUp" | "moveDown" | "moveLeft" | "moveRight" | "fight";
type Enemy = { x: number, y: number, state: "LIVE" | "DEAD" };

const MAP_SIZE: number = 11;
const BASIC_X_POSITION: number = 5;
const BASIC_Y_POSITION: number = 5;

const COMMANDS: Command[] =  ["moveUp", "moveDown", "moveLeft", "moveRight", "fight"];


export class Game {
	private gameState: GameState = "play";
	private isPaused: boolean = false;
	private commandBuffer: Command[] = [];
	private enemies: Enemy[] = [];
	private player: {x: number, y: number} = {x:BASIC_X_POSITION, y:BASIC_Y_POSITION};
	private fileInput: HTMLInputElement | null = null;

	constructor() {
		this.enemies =  [
			{ x: 0, y: 0, state: "LIVE" },
			{ x: MAP_SIZE - 1, y: 0, state: "LIVE" },
			{ x: 0, y: MAP_SIZE - 1, state: "LIVE" },
			{ x: MAP_SIZE - 1, y: MAP_SIZE - 1, state: "LIVE" }
		];
	}
	public start() {
		window.addEventListener("keydown", this.handleUserInput.bind(this));

		this.fileInput = document.querySelector<HTMLInputElement>("input[type=file]");
		this.fileInput?.addEventListener("change", this.handleFileInput.bind(this));

		this.gameLoop();
	}
	public restart(){
		this.player.x = BASIC_X_POSITION;
		this.player.y = BASIC_Y_POSITION;
		this.isPaused = false;
		this.gameState = "play";
		this.commandBuffer = [];
		this.enemies.forEach(e => e.state = "LIVE");
	}
	public stop(){

	}

	private handleUserInput(event: any) {
		if (this.gameState === "win" && event.key === "r") {
			this.restart();
			return;
		}
		if (event.key === "p") {
			this.isPaused = !this.isPaused;
			return;
		}
		if (this.isPaused) return;

		switch (event.key){
			case "ArrowUp": this.commandBuffer.push("moveUp"); break;
			case "ArrowDown": this.commandBuffer.push("moveDown"); break;
			case "ArrowLeft": this.commandBuffer.push("moveLeft"); break;
			case "ArrowRight": this.commandBuffer.push("moveRight"); break;
			case "f": case "F": this.commandBuffer.push("fight"); break;
		}
	}

	private async handleFileInput() {
		const file = this.fileInput?.files?.[0];
		if (!file) return;

		if (file.type === "text/plain") {
			const text = await file.text();
			this.enqueueCommandsFromText(text);
		} else {
			console.warn("Cannot add this file, please use .txt");
		}

	};

	private update() {
		const command = this.commandBuffer.shift();
		let isPlayerOnLiveEnemy = this.enemies.find(e => e.x === this.player.x && e.y === this.player.y && e.state === "LIVE");
		if (command === "fight") {
			const enemy = this.enemies.find(e => e.x === this.player.x && e.y === this.player.y && e.state === "LIVE");
			if (enemy) enemy.state = "DEAD";
		}

		if (command && command !== "fight") {
			this.gameState = "play";

			let newX = this.player.x;
			let newY = this.player.y;

			if (command === "moveUp") newY--;
			if (command === "moveDown") newY++;
			if (command === "moveRight") newX++;
			if (command === "moveLeft") newX--;

			if (newX >= 0 && newX < MAP_SIZE) {
				this.player.x = newX;
			}
			if (newY >= 0 && newY < MAP_SIZE) {
				this.player.y = newY;
			}
		}

		if (isPlayerOnLiveEnemy) {
			this.gameState = "fight";
		} else {
			this.gameState = "play";
		}

		if (this.enemies.every(e => e.state === "DEAD")) {
			this.gameState = "win";
			this.isPaused = true;
		}
	}

	private render() {
		console.clear();

		let grid = this.buildMap();

		this.addEnemies(grid, this.enemies, this.player.x, this.player.y);
		this.addPlayer(grid, this.player.x, this.player.y);

		let game = grid.map(row => row.join("")).join("\n");
		console.log(game);

		if (this.gameState === "win"){
			console.log(speechesData.win);
			console.log(speechesData.restart);
		}
		if (this.gameState === "fight") {
			console.log(speechesData.pressFight);
		}
		if (this.gameState === "play") {
			console.log(speechesData.play);
		}

		console.log("Commands in Q:", this.commandBuffer);
	}

	private buildMap(){
		return Array.from({ length: MAP_SIZE }, () => Array(MAP_SIZE).fill("⬜"));
	}

	private addEnemies(grid: string[][], enemies: Enemy[], playerX: number, playerY: number) {
		for (const e of this.enemies){
			if (e.state === "LIVE" && !(e.x === playerX && e.y === playerY)){
				grid[e.y][e.x] = "🤬";
			}
			if (e.state === "DEAD"){
				grid[e.y][e.x] = "☠️";
			}
		}
	}

	private addPlayer(grid: string[][], x: number, y: number) {
		grid[y][x] = this.gameState === "fight" ? "🤼" : "😎";
	}

	private gameLoop() {
		if (!this.isPaused) {
			this.update();
			this.render();
		}
		setTimeout(() => this.gameLoop(), 150);
	}

	private enqueueCommandsFromText(text: string) {
		const regex = new RegExp(COMMANDS.join("|").toLowerCase(), "gi");

		let match: any;
		while ((match = regex.exec(text)) !== null) {
			const found = COMMANDS.find(cmd => cmd.toLowerCase() === match[0].toLowerCase());
			if (found) {
				this.commandBuffer.push(found);
			}
		}
	}
}