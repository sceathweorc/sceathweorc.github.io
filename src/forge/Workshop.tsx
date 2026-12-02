import { useEffect, useState } from "react";
import { usePrefersReducedMotion } from "../media";
import { STRAYS, type Wrapper } from "../wrappers";
import { Plate } from "./artwork";
import { Smith } from "./Bagworm";
import { StraySparks } from "./StraySparks";

// The bench. Each order is carried by the insect it is built on, drawer to
// drawer, left to right, and Bagworm hammers at the fitting drawer. It is a
// toy: every order goes all the way to the rack whatever its real stage, and
// the table under it says the real stage. Decoration only, so aria-hidden;
// the caption says what it shows and the button stops it.

const STATIONS = ["order", "measure", "fit", "test", "rack"] as const;
const FIT = STATIONS.indexOf("fit");
const RACK = STATIONS.indexOf("rack");

// A worker's place in its loop: off-stage left, each drawer, off-stage right.
// Off-stage left is where it swaps its finished order for the next one.
const LOOP = STATIONS.length + 2;
const OFF_LEFT = 0;
const OFF_RIGHT = LOOP - 1;

// Three workers, two places apart in a loop of seven, so no two ever share a
// drawer.
const START = [1, 3, 5];
const TICK_MS = 1800;
const WALK_MS = 1000;

// Everything on the bench is a function of the tick, so there is one piece
// of state and nothing to keep in sync.
const placeAt = (worker: number, tick: number): number => (START[worker]! + tick) % LOOP;

// Worker w carries orders w, w + 3, w + 6, ..., taking the next each time it
// passes off-stage left. Between them the three walk the whole list.
const orderAt = (worker: number, tick: number): Wrapper => {
	const laps = Math.floor((START[worker]! + tick) / LOOP);
	return STRAYS[(worker + laps * START.length) % STRAYS.length]!;
};

// The rack keeps the tag of the last order to reach it: the worker fewest
// steps past the rack, and what it was carrying when it got there.
function rackedAt(tick: number): Wrapper {
	let best = 0;
	let since = LOOP;
	START.forEach((_, w) => {
		const steps = (placeAt(w, tick) - (RACK + 1) + LOOP) % LOOP;
		if (steps < since) {
			since = steps;
			best = w;
		}
	});
	return orderAt(best, tick - since);
}

/** Centre of a loop position, as a percentage of the bench's working width. */
const leftOf = (at: number): string => `${((at - 1 + 0.5) / STATIONS.length) * 100}%`;

// The wall behind the bench: a rail the full width of the bench and the tools
// hanging off it, spread along it. One stroke weight, no fills, the same line
// style as the drawn-here props on Smiduweorc. Each is drawn hanging from
// (12, 0) in a 24 x 56 box.
const TOOLS: string[] = [
	"M12 0 V8 M12 16 V50 M0 8 H24 V16 H0 Z",
	"M8 0 V6 M16 0 V6 M8 6 L2 42 L8 50 M16 6 L22 42 L16 50 M10 20 a2 2 0 1 0 4 0 a2 2 0 1 0 -4 0",
	"M12 0 V8 M8 8 H16 V44 L12 50 L8 44 Z",
	"M12 0 V38 M6 44 A6 6 0 1 1 18 44",
	"M12 0 V8 M6 8 H18 V13 H6 Z M12 13 V50",
];

function ToolRail() {
	return (
		<div className="absolute inset-x-6 top-3 text-theme-comment">
			<div className="h-0.5 rounded-full bg-current" />
			<div className="flex justify-around px-4">
				{TOOLS.map((d, i) => (
					<svg
						key={i}
						viewBox="0 0 24 56"
						className="h-12 w-5 lg:h-16 lg:w-7"
						fill="none"
						stroke="currentColor"
						strokeWidth={1.5}
						strokeLinecap="round"
						strokeLinejoin="round"
						vectorEffect="non-scaling-stroke"
					>
						<path d={d} vectorEffect="non-scaling-stroke" />
					</svg>
				))}
			</div>
		</div>
	);
}

export function Workshop() {
	const reduced = usePrefersReducedMotion();
	const [running, setRunning] = useState(true);
	const [tick, setTick] = useState(0);
	const moving = running && !reduced;

	useEffect(() => {
		if (!moving) return;
		const id = window.setInterval(() => setTick((t) => t + 1), TICK_MS);
		return () => clearInterval(id);
	}, [moving]);

	const workers = START.map((_, w) => ({ id: w, at: placeAt(w, tick), order: orderAt(w, tick) }));
	const occupied = new Set(workers.map((w) => w.at - 1));
	const racked = rackedAt(tick);

	return (
		<figure>
			<div
				aria-hidden="true"
				className="relative h-52 select-none lg:h-64 overflow-hidden rounded-lg border border-theme-border bg-theme-panel"
			>
				<ToolRail />
				{moving && <StraySparks area="inset-x-0 top-0 bottom-[4.5rem]" />}

				{/* Inset from the walls, so a tag at the first or last drawer
				    is not cut off by the bench's edge. */}
				<div className="absolute inset-x-3 bottom-[4.5rem] top-0">
					{/* Bagworm stands behind the fitting drawer, right of centre so
					    the worker at that drawer stays in front of his can. */}
					<div
						className="absolute bottom-0 w-8 lg:w-11"
						style={{ left: `calc(${leftOf(FIT + 1)} + 0.6rem)` }}
					>
						<Smith working={moving && occupied.has(FIT)} />
					</div>

					{workers.map((w) => {
						const off = w.at === OFF_LEFT || w.at === OFF_RIGHT;
						return (
							<div
								key={w.id}
								className="absolute bottom-0 flex -translate-x-1/2 flex-col items-center"
								style={{
									left: leftOf(w.at),
									opacity: off ? 0 : 1,
									// Back to the start is a jump, not a walk across the bench.
									transition: w.at === OFF_LEFT ? "none" : `left ${WALK_MS}ms ease-in-out, opacity ${WALK_MS}ms`,
								}}
							>
								<span className="mb-1 max-w-[3.75rem] -rotate-3 truncate rounded-sm border border-theme-accent bg-theme-bg px-1 font-mono text-tag text-theme-text sm:max-w-[6rem]">
									{w.order.name}
								</span>
								<span key={moving ? tick : -1} className={moving ? "forge-waddle" : ""}>
									<Plate host={w.order.host} className="h-9 text-theme-text-primary lg:h-12" />
								</span>
							</div>
						);
					})}
				</div>

				<div className="absolute inset-x-0 bottom-0 grid h-[4.5rem] grid-cols-5 gap-1 border-t-2 border-theme-text-secondary px-1 pt-1">
					{STATIONS.map((name, i) => (
						<div key={name} className="relative overflow-hidden rounded-sm border border-theme-border bg-theme-bg">
							{i === RACK && (
								// At the top: that is the part an open drawer shows.
								<span className="absolute inset-x-1 top-0.5 truncate text-center font-mono text-tag text-theme-text-secondary">
									{racked.name}
								</span>
							)}
							<div className={"forge-drawer h-full border-t border-theme-border bg-theme-panel " + (occupied.has(i) || i === RACK ? "forge-drawer-open" : "")}>
								<span className="block pt-0.5 text-center font-hand text-xs text-theme-text-secondary">{name}</span>
								<span className="mx-auto mt-1 block h-1 w-6 rounded-full bg-theme-text-secondary" />
							</div>
						</div>
					))}
				</div>
			</div>
			<figcaption className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm text-theme-text-secondary">
				<span className="max-w-prose">
					Orders move left to right, each carried by the insect it is built on. It is a toy and
					every order reaches the rack. The Strays table has each wrapper's real stage.
				</span>
				{!reduced && (
					<button
						type="button"
						onClick={() => setRunning((r) => !r)}
						className="min-h-11 rounded-lg border border-theme-text-secondary px-3 text-theme-text transition-colors hover:border-theme-accent hover:text-theme-text-primary"
					>
						{running ? "stop the bench" : "start the bench"}
					</button>
				)}
			</figcaption>
		</figure>
	);
}
