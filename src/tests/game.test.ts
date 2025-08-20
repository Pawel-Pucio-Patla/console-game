import { describe, it, expect, beforeEach } from "vitest";

type Enemy = { x: number; y: number; state: "LIVE" | "DEAD" };

function createEnemies(mapSize: number): Enemy[] {
	return [
		{ x: 0, y: 0, state: "LIVE" },
		{ x: mapSize - 1, y: 0, state: "LIVE" },
		{ x: 0, y: mapSize - 1, state: "LIVE" },
		{ x: mapSize - 1, y: mapSize - 1, state: "LIVE" },
	];
}

describe("Game Loop Logic", () => {
	let playerX: number;
	let playerY: number;
	let enemies: Enemy[];
	const mapSize = 5;

	beforeEach(() => {
		playerX = 2;
		playerY = 2;
		enemies = createEnemies(mapSize);
	});

	it("player moves up", () => {
		let newY = playerY - 1;
		if (newY >= 0 && newY < mapSize) {
			playerY = newY;
		}
		expect(playerY).toBe(1);
	});

	it("player cannot move outside map", () => {
		playerY = 0;
		let newY = playerY - 1;
		if (newY >= 0 && newY < mapSize) {
			playerY = newY;
		}
		expect(playerY).toBe(0);
	});

	it("fight kills enemy on same position", () => {
		playerX = 0;
		playerY = 0;

		let enemy = enemies.find(e => e.x === playerX && e.y === playerY && e.state === "LIVE");
		if (enemy) {
			enemy.state = "DEAD";
		}

		expect(enemies[0].state).toBe("DEAD");
	});

	it("game is won when all enemies are DEAD", () => {
		enemies.forEach(e => e.state = "DEAD");
		const isWin = enemies.every(e => e.state === "DEAD");
		expect(isWin).toBe(true);
	});
});
