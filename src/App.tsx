import { useEffect, useState, type ReactNode } from "react";
import { Bubble, ForgeGate, Smith } from "./forge/Bagworm";
import { Workshop } from "./forge/Workshop";
import { hasBeenGreeted, markGreeted } from "./greeting";
import { SettingsButton } from "./SettingsButton";
import { initializeTheme, type Theme } from "./theme";
import { HOST_NAME, STRAYS } from "./wrappers";

const SMIDUWEORC = "https://github.com/Smiduweorc";

function Link({ href, children }: { href: string; children: ReactNode }) {
	return (
		<a
			href={href}
			// Underlined in every palette: the Monochromes give the accent the
			// same grey as secondary text, so colour alone would not mark it.
			className="text-theme-accent underline underline-offset-2 hover:text-theme-text-primary"
		>
			{children}
		</a>
	);
}

function Heading({ children }: { children: ReactNode }) {
	return (
		<h2 className="font-display mt-10 mb-3 border-b border-theme-comment pb-1 text-2xl font-semibold text-theme-text-primary">
			{children}
		</h2>
	);
}

// A list rather than a table so each row can stack into a card on a phone.
// The column labels are a header row from sm up, and per-field labels below.
// Each row is its own grid, so every column needs a fixed width to line up;
// the first fits newYorkTimes-dung-beetle, the longest name, in Plex Mono.
function Strays() {
	const grid = "sm:grid sm:grid-cols-[14rem_7rem_1fr_11rem] lg:grid-cols-[16rem_9rem_1fr_16rem] sm:gap-x-4";
	return (
		<div className="border border-theme-border bg-theme-panel text-[0.925rem]">
			<div aria-hidden="true" className={`hidden ${grid} border-b border-theme-border px-3 py-2 font-semibold text-theme-text-secondary`}>
				<span>Wrapper</span>
				<span>Host</span>
				<span>Wraps</span>
				<span>Stage</span>
			</div>
			<ul>
				{STRAYS.map((w) => (
					<li key={w.name} className={`${grid} border-b border-theme-border px-3 py-2.5 last:border-b-0`}>
						<span className="font-mono whitespace-nowrap">
							<Link href={w.href}>{w.name}</Link>
						</span>
						<span className="block">
							<span className="text-theme-text-secondary sm:sr-only">Host: </span>
							{HOST_NAME[w.host]}
						</span>
						<span className="block">
							<span className="sr-only">Wraps: </span>
							{w.target}
						</span>
						<span className="block text-theme-text-secondary">
							<span className="sr-only">Stage: </span>
							{w.stage}
						</span>
					</li>
				))}
			</ul>
		</div>
	);
}

function App() {
	const [theme, setTheme] = useState<Theme>(() => initializeTheme());
	// "pending" is what the prerendered HTML holds: the build cannot know
	// whether this visitor has met Bagworm, so he is left out until it does.
	const [gate, setGate] = useState<"pending" | "open" | "done">("pending");

	useEffect(() => {
		setGate(hasBeenGreeted() ? "done" : "open");
	}, []);

	// index.html covers the page on a first visit so it does not flash up
	// before the greeting; the greeting is up now, or is not coming.
	useEffect(() => {
		if (gate !== "pending") document.documentElement.removeAttribute("data-gate");
	}, [gate]);

	const closeGate = () => {
		markGreeted();
		setGate("done");
	};

	return (
		<div className="min-h-screen bg-theme-bg text-theme-text">
			{/* Inert behind the greeting, settings button included, so Tab and
			    screen readers stay in it. */}
			<div inert={gate === "open"}>
				<div className="mx-auto max-w-6xl px-5 py-12 leading-relaxed sm:px-8">
					<header className="mb-8">
						<h1 className="font-display mb-2 text-4xl font-semibold text-theme-text-primary sm:text-5xl">
							Sceathweorc
						</h1>
						<p className="max-w-prose">
							Wrappers that fit <Link href="https://smiduweorc.github.io/">Smiduweorc</Link> projects
							to one specific API, database, framework or tool.
						</p>
					</header>

					<main>
						<Workshop />

						<section>
							<Heading>What goes here</Heading>
							{/* Bagworm on the left, the plain list beside him from lg up. */}
							<div className="grid gap-8 lg:grid-cols-[3fr_2fr] lg:items-end">
								<div className="flex items-end gap-4">
									<Smith working={false} className="w-12 shrink-0 lg:w-14" />
									<Bubble className="flex-1">
										<p className="mb-2">
											smiduweorc makes a tool once, for everyone. we take one and fit it to a single
											target, like a strava client built on dung beetle, a burying beetle guard for one
											provider's webhooks, an argia store for one vector database, or lacewing and
											antlion inside elysiajs.
										</p>
										<p>
											whatever's odd about that target is our problem. endpoints, auth headers, paging,
											error bodies, a database driver's habits, a framework's plugin hooks. the rest
											stays with the tool we started from.
										</p>
										<button
											type="button"
											onClick={() => setGate("open")}
											className="mt-1 inline-flex min-h-11 items-center font-sans text-xs text-theme-text-secondary underline underline-offset-2 hover:text-theme-accent"
										>
											hear the whole welcome again
										</button>
									</Bubble>
								</div>
								<div>
									<p className="mb-2">Not included in a wrapper:</p>
									<ul className="list-disc space-y-1 pl-6">
										<li>Retries, timeouts and breakers: <Link href={`${SMIDUWEORC}/firefly`}>Firefly</Link>, around the call.</li>
										<li>Caching: <Link href={`${SMIDUWEORC}/Repletes`}>Repletes</Link>.</li>
										<li>Idempotency keys: <Link href={`${SMIDUWEORC}/mycocepurus-smithii`}>mycocepurus-smithii</Link>.</li>
										<li>Fixes to the project underneath: upstream, to Smiduweorc.</li>
									</ul>
								</div>
							</div>
						</section>

						<section>
							<Heading>Strays</Heading>
							<p className="mb-4 max-w-prose">
								These were written before the org existed and still live on a personal account.
								Host is the Smiduweorc project each one is built on.
							</p>
							<Strays />
						</section>

						<section>
							<Heading>Lore</Heading>
							<p className="max-w-prose">
								Smiduweorc is roughly "smith's work" in Old English, and Sceathweorc is "sheath
								work". The smith makes the blade and somebody else makes the thing you carry it in.
							</p>
						</section>
					</main>

					<footer className="mt-12 text-sm text-theme-text-secondary">
						Same people and same opinions as <Link href={SMIDUWEORC}>Smiduweorc</Link>. ISC.
					</footer>
				</div>

				<div className="fixed bottom-6 right-6 z-50">
					<SettingsButton currentTheme={theme} onThemeChange={setTheme} />
				</div>
			</div>

			{gate === "open" && <ForgeGate onDone={closeGate} />}
		</div>
	);
}

export default App;
