import { describe, it, expect, beforeEach, vi } from "vitest";
import { Game } from "../Game.js";

describe("Game", ()=> {
	it("is defined", ()=> {
		expect(Game).toBeTruthy();
	});

	it("can be started", ()=> {
		const game = new Game();

		expect(game.start).toBeTruthy();
	});

	it("observes user inputs after start", ()=> {
		const spy = vi.spyOn(window, "addEventListener");

		const game = new Game();
		game.start();

		expect(spy).toHaveBeenCalled();
	});

	it("observes user keydown inputs after start", ()=> {
		const spy = vi.spyOn(window, "addEventListener");

		const game = new Game();
		game.start();

		expect(spy.mock.calls[0][0]).toBe("keydown");
	});

	it("can be stoped", ()=> {
		const game = new Game();

		expect(game.stop).toBeTruthy();
	});

	it("can be restarted", ()=> {
		const game = new Game();

		expect(game.restart).toBeTruthy();
	});
});
