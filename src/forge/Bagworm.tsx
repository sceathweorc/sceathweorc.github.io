import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { usePrefersReducedMotion } from "../media";
import { Plate } from "./artwork";
import { StraySparks } from "./StraySparks";

// Bagworm at the forge. One frame, grml's drawing of him in his can with a
// hammer and a wrench (art/bagworm_hammer.svg, built by build-mascot.py).
// He has no other frames here, so everything he does is the whole drawing
// moving: a swing that pivots on the can's base, and sparks off the hammer.

// Grey lines for dark palettes, black for light ones. Both are in the page
// and index.css shows the one that matches html[data-scheme], so the right
// one is up from the first paint, before any script has run.
const FRAME_SRC = { dark: "/mascot/bagworm_hammer.webp", light: "/mascot/bagworm_hammer_ink.webp" };
// build-mascot.py prints the size; reserve it so the image never reflows.
const FRAME_ASPECT = 400 / 1385;

type Vars = CSSProperties & Record<`--${string}`, string>;

const OPENER = "*clang* oh! a customer!";

// One line per beat. Lowercase, his voice. Facts in them match the profile
// README; the profile is where they are kept, so change both together.
const INTRO: ReactNode[] = [
	"every sword, a scabbard.",
	<>
		ours are forged from thin chitin and heavy metal. a worthy scabbard for a sharp blade. this is{" "}
		<span className="font-display text-lg font-semibold text-theme-accent">Sceathweorc</span>.
	</>,
	"the smiths next door make the blades. dung beetle writes api clients, lacewing checks tokens. none of them come with anything to carry them in.",
	"so we fit one to one job. a strava client on dung beetle, say, or lacewing inside elysiajs. whatever's odd about the target, we file down here.",
	"the blade stays theirs, though. retries and fixes go back next door.",
	"orders are on the bench. come in, mind the sparks.",
];
// How long each line stays up before the next, in ms. Roughly 2s plus 60ms a
// character, so the long lines get the time to be read; "next" skips ahead.
const OPENER_MS = 2400;
const INTRO_BEAT_MS = [3600, 9000, 10500, 10500, 6500];

export function Bubble({ children, className = "" }: { children: ReactNode; className?: string }) {
	return (
		<div
			className={
				"font-hand relative rounded-2xl border border-theme-border bg-theme-panel px-4 py-3 text-sm leading-relaxed text-theme-text shadow-xl " +
				className
			}
		>
			{children}
		</div>
	);
}

/** Sparks off the hammer head, timed to land with each swing. */
function Sparks() {
	return (
		<span aria-hidden="true" className="absolute left-[12%] top-[5%]">
			{Array.from({ length: 7 }, (_, i) => {
				const a = Math.PI * (0.9 + (i / 6) * 1.2);
				return (
					<span
						key={i}
						className="forge-spark absolute h-1 w-1 rounded-full bg-theme-accent"
						style={{ "--to": `translate(${Math.cos(a) * 34}px, ${Math.sin(a) * 26}px)` } as Vars}
					/>
				);
			})}
		</span>
	);
}

/** The drawing. `working` swings the hammer and throws sparks. */
export function Smith({ working, className = "" }: { working: boolean; className?: string }) {
	return (
		<div className={"relative " + className} style={{ aspectRatio: FRAME_ASPECT }}>
			{(["dark", "light"] as const).map((scheme) => (
				<img
					key={scheme}
					src={FRAME_SRC[scheme]}
					alt=""
					draggable={false}
					// The hidden frame never loads until a palette change shows it.
					loading="lazy"
					className={`mascot-${scheme} absolute inset-0 h-full w-full select-none ` + (working ? "forge-swing" : "")}
				/>
			))}
			{working && <Sparks />}
		</div>
	);
}

function Sword({ sheathed, leaving }: { sheathed: boolean; leaving: boolean }) {
	return (
		<svg
			viewBox="0 0 40 160"
			className={"w-11 text-theme-text-secondary " + (leaving ? "forge-leave" : "forge-drop")}
			fill="none"
			stroke="currentColor"
			strokeWidth={2}
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			<path d="M20 4 L26 18 L26 108 L14 108 L14 18 Z" />
			<path d="M4 110 H36 M20 112 V140 M14 146 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0" />
			{sheathed && (
				<path
					className="forge-sheath text-theme-accent"
					stroke="currentColor"
					fill="currentColor"
					fillOpacity={0.25}
					d="M11 30 H29 V100 Q29 106 20 108 Q11 106 11 100 Z"
				/>
			)}
		</svg>
	);
}

/** What happens around him while each INTRO line is up. Decoration only:
 *  aria-hidden, and never rendered without motion. */
function ForgeStage({ step }: { step: number | null }) {
	if (step === null) return null;
	return (
		<div aria-hidden="true" className="pointer-events-none absolute inset-0">
			{step >= 1 && (
				<span className="forge-stamp absolute left-1/2 top-[8%] -z-10 whitespace-nowrap font-display text-[clamp(3rem,13vw,6.5rem)] font-semibold leading-none text-theme-accent/15">
					sceath weorc
				</span>
			)}
			{step <= 1 && (
				<span className="absolute bottom-[8%] left-[105%]">
					<Sword sheathed={step === 1} leaving={false} />
				</span>
			)}
			{step === 2 && (
				<span className="absolute bottom-0 left-1/2 flex gap-6 text-theme-text-secondary">
					{(["dung-beetle", "aphid"] as const).map((host, i) => (
						<span key={host} className="forge-scuttle" style={{ animationDelay: `${i * 900}ms` }}>
							<Plate host={host} className="h-7" />
						</span>
					))}
				</span>
			)}
			{step === 4 && (
				<span className="absolute bottom-[8%] left-[105%]">
					<Sword sheathed leaving />
				</span>
			)}
		</div>
	);
}

/** The first-visit greeting. Every line has a "next", Escape lets you in at
 *  any point, and with reduced motion the whole thing is one still bubble. */
export function ForgeGate({ onDone }: { onDone: () => void }) {
	const reduced = usePrefersReducedMotion();
	const [step, setStep] = useState<number | null>(null);
	const [leaving, setLeaving] = useState(false);
	const button = useRef<HTMLButtonElement>(null);
	const answered = useRef(false);

	useEffect(() => {
		if (reduced) return;
		const id = window.setTimeout(() => setStep((s) => s ?? 0), OPENER_MS);
		return () => clearTimeout(id);
	}, [reduced]);

	// One line at a time. Each moves on by itself once it has had time to be
	// read, or straight away on "next"; the last one waits for "come in".
	useEffect(() => {
		if (step === null || reduced || step === INTRO.length - 1) return;
		const id = window.setTimeout(
			() => setStep((s) => (s === null ? s : s + 1)),
			INTRO_BEAT_MS[step] ?? 4000,
		);
		return () => clearTimeout(id);
	}, [step, reduced]);

	const enter = useCallback(() => {
		if (answered.current) return;
		answered.current = true;
		setLeaving(true);
		window.setTimeout(onDone, reduced ? 0 : 500);
	}, [onDone, reduced]);

	useEffect(() => {
		const onKey = (e: KeyboardEvent) => {
			if (e.key === "Escape") enter();
			// The button is the dialog's only control and the page behind is
			// inert, so Tab would otherwise leave the document altogether.
			if (e.key === "Tab") {
				e.preventDefault();
				button.current?.focus();
			}
		};
		document.addEventListener("keydown", onKey);
		return () => document.removeEventListener("keydown", onKey);
	}, [enter]);

	// A keyboard visitor lands on the button, so Enter walks the lines, and
	// goes back to wherever they were (the replay link) once it closes.
	useEffect(() => {
		const before = document.activeElement;
		button.current?.focus({ preventScroll: true });
		return () => {
			if (before instanceof HTMLElement && before.isConnected) before.focus({ preventScroll: true });
		};
	}, []);

	const last = reduced || step === INTRO.length - 1;
	const shown = reduced ? (
		<span className="flex flex-col gap-2">
			{INTRO.map((l, i) => (
				<span key={i}>{l}</span>
			))}
		</span>
	) : step === null ? (
		OPENER
	) : (
		INTRO[step]
	);

	return (
		<div
			role="dialog"
			aria-modal="true"
			aria-label="Welcome to the Sceathweorc forge"
			className={
				"fixed inset-0 z-[60] flex items-center justify-center overflow-hidden bg-theme-bg px-6 transition-opacity duration-500 " +
				(leaving ? "pointer-events-none opacity-0" : "opacity-100")
			}
		>
			{!reduced && <div aria-hidden="true" className={"forge-glow " + (last ? "forge-glow-open" : "")} />}
			{!reduced && !leaving && <StraySparks />}
			<div className="relative flex w-full max-w-sm flex-col items-center">
				<div className="relative z-20 mb-4 min-h-[8rem] w-full">
					<Bubble className="mx-auto w-fit max-w-sm text-center">
						<span aria-live="polite">{shown}</span>
						<span className="mt-3 flex justify-center">
							<button
								ref={button}
								type="button"
								onClick={last ? enter : () => setStep((s) => (s ?? -1) + 1)}
								className="min-h-11 rounded-lg border border-theme-accent bg-theme-panel px-4 font-sans text-sm font-medium text-theme-text-primary transition-colors hover:bg-theme-accent hover:text-theme-bg focus-visible:bg-theme-accent focus-visible:text-theme-bg"
							>
								{last ? "come in" : "next"}
							</button>
						</span>
					</Bubble>
				</div>
				<div className="relative w-24">
					{!reduced && <ForgeStage step={step} />}
					<Smith working={!reduced && !leaving} />
				</div>
			</div>
		</div>
	);
}
