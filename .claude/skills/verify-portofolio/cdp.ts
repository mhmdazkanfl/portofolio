#!/usr/bin/env bun
// Raw CDP for what agent-browser can't do on local Chrome. verify.sh calls it.
//   cdp.ts <browser-ws-url> <site-url> throttle <latency-ms>
//     Slow every request from the site's tab, cache off. Emulation lasts only while
//     this connection is open, so it runs until killed.
//   cdp.ts <browser-ws-url> <site-url> tap <x> <y>
//     One real touch tap (touchstart, touchend) at viewport point x, y, then exit.

type Message = { id?: number; result?: any; error?: unknown };

const [wsUrl, siteUrl, command, ...args] = process.argv.slice(2);
const numbers = args.map(Number);
const usage =
	"usage: cdp.ts <browser-ws-url> <site-url> throttle <latency-ms> | tap <x> <y>";
const valid =
	wsUrl &&
	siteUrl &&
	((command === "throttle" && numbers.length === 1) || (command === "tap" && numbers.length === 2)) &&
	numbers.every(Number.isFinite);
if (!valid) {
	console.error(usage);
	process.exit(2);
}

const ws = new WebSocket(wsUrl);
let nextId = 0;
const pending = new Map<number, (message: Message) => void>();

function send(method: string, params: object = {}, sessionId?: string): Promise<any> {
	const id = ++nextId;
	ws.send(JSON.stringify({ id, method, params, sessionId }));
	return new Promise((resolve, reject) => {
		pending.set(id, (message) =>
			message.error
				? reject(new Error(`${method}: ${JSON.stringify(message.error)}`))
				: resolve(message.result)
		);
	});
}

ws.addEventListener("message", (event) => {
	const message: Message = JSON.parse(String(event.data));
	if (message.id === undefined) return;
	pending.get(message.id)?.(message);
	pending.delete(message.id);
});
ws.addEventListener("close", () => process.exit(0));

async function attach(): Promise<{ sessionId: string; url: string }> {
	const { targetInfos } = await send("Target.getTargets");
	const pages = targetInfos.filter((t: { type: string }) => t.type === "page");
	const target = pages.find((t: { url: string }) => t.url.startsWith(siteUrl));
	if (!target) {
		const urls = pages.map((t: { url: string }) => t.url).join(", ") || "none";
		throw new Error(`no tab on ${siteUrl}; tabs: ${urls}`);
	}
	const { sessionId } = await send("Target.attachToTarget", { targetId: target.targetId, flatten: true });
	return { sessionId, url: target.url };
}

ws.addEventListener("open", async () => {
	try {
		const { sessionId, url } = await attach();
		if (command === "throttle") {
			const [latency] = numbers;
			await send("Network.enable", {}, sessionId);
			await send("Network.setCacheDisabled", { cacheDisabled: true }, sessionId);
			await send(
				"Network.emulateNetworkConditions",
				{ offline: false, latency, downloadThroughput: -1, uploadThroughput: -1 },
				sessionId
			);
			console.log(`throttling ${url} with ${latency}ms latency`);
			return;
		}
		const [x, y] = numbers;
		const point = { x, y, radiusX: 4, radiusY: 4, force: 1, id: 0 };
		await send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [point] }, sessionId);
		await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }, sessionId);
		console.log(`tapped ${x},${y} on ${url}`);
		process.exit(0);
	} catch (error) {
		console.error(String(error));
		process.exit(1);
	}
});

for (const signal of ["SIGTERM", "SIGINT"] as const) process.on(signal, () => process.exit(0));
