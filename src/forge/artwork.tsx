// Host artwork, from Smiduweorc's public/collection/. Those are grml's
// drawings turned into alpha masks by Smiduweorc's build-artwork.py, so they
// are painted in currentColor and follow the palette like the text does.
// All are drawn side-on, facing right, which is the way the bench runs.

export type HostKey = "dung-beetle" | "aphid" | "rove-beetle";

// Ratios are the mask dimensions Smiduweorc's build-artwork.py printed. They
// only exist so layout can reserve the right box before the image loads.
const ARTWORK: Record<HostKey, { src: string; ratio: number }> = {
	"dung-beetle": { src: "/collection/dung-beetle.png", ratio: 550 / 367 },
	aphid: { src: "/collection/aphid.png", ratio: 456 / 211 },
	"rove-beetle": { src: "/collection/rove-beetle.png", ratio: 477 / 228 },
};

export function Plate({ host, className = "" }: { host: HostKey; className?: string }) {
	const art = ARTWORK[host];
	return (
		<span
			aria-hidden="true"
			className={"block bg-current " + className}
			style={{
				aspectRatio: art.ratio,
				maskImage: `url(${art.src})`,
				WebkitMaskImage: `url(${art.src})`,
				maskRepeat: "no-repeat",
				WebkitMaskRepeat: "no-repeat",
				maskPosition: "center",
				WebkitMaskPosition: "center",
				maskSize: "contain",
				WebkitMaskSize: "contain",
			}}
		/>
	);
}
