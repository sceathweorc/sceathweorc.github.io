import { useEffect, useState, type CSSProperties } from "react";

// Sparks that come out of nowhere: a short burst at a random spot, every so
// often, as if something off to the side was struck. The parent must be
// positioned, and `area` places the sparks inside it. Decoration only, so
// aria-hidden, and the caller mounts it only when motion is allowed.

type Vars = CSSProperties & Record<`--${string}`, string>;

type Burst = { id: number; x: number; y: number; sparks: string[] };

const GAP_MS_MIN = 600;
const GAP_MS_MAX = 2400;
// Matches forge-stray in index.css; a burst is removed once it has played.
const BURST_MS = 900;
const SPARKS_MIN = 4;
const SPARKS_MAX = 8;
// Bursts stay this far in from the edges, in percent, so none is cut in half.
const EDGE_PCT = 8;

const between = (min: number, max: number): number => min + Math.random() * (max - min);

function burst(id: number): Burst {
	const count = Math.floor(between(SPARKS_MIN, SPARKS_MAX + 1));
	return {
		id,
		x: between(EDGE_PCT, 100 - EDGE_PCT),
		y: between(EDGE_PCT, 100 - EDGE_PCT),
		// Thrown mostly upward and out, then pulled down: the end point sits
		// below where a straight throw would land.
		sparks: Array.from({ length: count }, () => {
			const angle = between(Math.PI * 1.05, Math.PI * 1.95);
			const reach = between(28, 64);
			return `translate(${Math.cos(angle) * reach}px, ${Math.sin(angle) * reach + between(14, 28)}px)`;
		}),
	};
}

export function StraySparks({ area = "inset-0" }: { area?: string }) {
	const [bursts, setBursts] = useState<Burst[]>([]);

	useEffect(() => {
		let next = 0;
		let timer = 0;
		const removals = new Set<number>();
		const strike = () => {
			const b = burst(next++);
			setBursts((all) => [...all, b]);
			const removal = window.setTimeout(() => {
				removals.delete(removal);
				setBursts((all) => all.filter((x) => x.id !== b.id));
			}, BURST_MS);
			removals.add(removal);
			timer = window.setTimeout(strike, between(GAP_MS_MIN, GAP_MS_MAX));
		};
		timer = window.setTimeout(strike, between(GAP_MS_MIN, GAP_MS_MAX));
		return () => {
			clearTimeout(timer);
			removals.forEach(clearTimeout);
		};
	}, []);

	return (
		<div aria-hidden="true" className={"pointer-events-none absolute " + area}>
			{bursts.map((b) => (
				<span key={b.id} className="absolute" style={{ left: `${b.x}%`, top: `${b.y}%` }}>
					{b.sparks.map((to, i) => (
						<span
							key={i}
							className="forge-stray absolute h-1.5 w-1.5 rounded-full bg-theme-accent"
							style={{ "--to": to } as Vars}
						/>
					))}
				</span>
			))}
		</div>
	);
}
