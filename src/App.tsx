import { useEffect, useState, type ReactNode } from "react";
import { Bubble, ForgeGate, Smith } from "./forge/Bagworm";
import { Workshop } from "./forge/Workshop";
import { hasBeenGreeted, markGreeted } from "./greeting";
import { SettingsButton } from "./SettingsButton";
import { initializeTheme, type Theme } from "./theme";

const SMIDUWEORC = "https://github.com/Smiduweorc";
const SCEATHWEORC = "https://github.com/sceathweorc";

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
						<p className="mb-3 max-w-prose">
							Wrappers that fit <Link href="https://smiduweorc.github.io/">Smiduweorc</Link> projects
							to one specific API, database, framework or tool. The repos are on GitHub
							at <Link href={SCEATHWEORC}>github.com/sceathweorc</Link>.
						</p>
						<dl className="grid max-w-prose gap-x-4 gap-y-1 text-[0.925rem] sm:grid-cols-[9rem_1fr]">
							<dt className="font-semibold text-theme-text-primary">
								<Link href={SMIDUWEORC}>Smiduweorc</Link>
							</dt>
							<dd>General tools, each made once for any target: Dung Beetle, Aphid, Rove Beetle and the rest.</dd>
							<dt className="font-semibold text-theme-text-primary">
								<Link href={SCEATHWEORC}>Sceathweorc</Link>
							</dt>
							<dd>This org. Each repo takes one of those tools and fits it to a single named target, like Discord or Strava.</dd>
						</dl>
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
							<Heading>Lore</Heading>
							<p className="max-w-prose">
								Smiduweorc is roughly "smith's work" in Old English, and Sceathweorc is "sheath
								work". The smith makes the blade and somebody else makes the thing you carry it in.
							</p>
						</section>
					</main>

					<footer className="mt-12 text-sm text-theme-text-secondary">
						<Link href={SCEATHWEORC}>Sceathweorc on GitHub</Link>. Same people and same opinions as <Link href={SMIDUWEORC}>Smiduweorc</Link>, a separate org. ISC.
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
