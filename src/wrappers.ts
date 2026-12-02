import type { HostKey } from "./forge/artwork";

// Every wrapper on the site. Facts come from each repo's README. Stage says
// whether it is on npm and what is unfinished, and stays short.

export type Wrapper = {
	/** Repo name, as the repo spells it. */
	name: string;
	/** The Smiduweorc project it is built on. */
	host: HostKey;
	/** What it fits the host to. */
	target: string;
	stage: string;
	href: string;
};

export const HOST_NAME: Record<HostKey, string> = {
	"dung-beetle": "Dung Beetle",
	aphid: "Aphid",
	"rove-beetle": "Rove Beetle",
};

// Written before the org existed and still on a personal account. When one
// moves here, change its href and leave the rest.
const STRAY = "https://github.com/grmlqSOTFTtk";

export const WRAPPERS: Wrapper[] = [
	{
		name: "discord-rove-beetle",
		host: "rove-beetle",
		target: "Discord REST API v10, generated from Discord's OpenAPI spec",
		stage: "On npm as smiduweorc-discord-utcp. REST only.",
		href: "https://github.com/sceathweorc/discord-rove-beetle",
	},
	{
		name: "strava-dung-beetle",
		host: "dung-beetle",
		target: "Strava API v3, the 29 paths in Strava's own document",
		stage: "Not on npm. Clone and build.",
		href: `${STRAY}/strava-dung-beetle`,
	},
	{
		name: "newYorkTimes-dung-beetle",
		host: "dung-beetle",
		target: "New York Times Semantic API v2, both of its endpoints",
		stage: "Not on npm. Clone and build.",
		href: `${STRAY}/newYorkTimes-dung-beetle`,
	},
	{
		name: "zoom-dung-beetle",
		host: "dung-beetle",
		target: "Zoom API",
		stage: "Not on npm. No docs yet.",
		href: `${STRAY}/zoom-dung-beetle`,
	},
	{
		name: "aphid-fandom-wikia",
		host: "aphid",
		target: "Fandom (MediaWiki) Action API: opensearch, parse, query",
		stage: "Unfinished. The actions are not exported yet.",
		href: `${STRAY}/aphid-fandom-wikia`,
	},
	{
		name: "Aphid-AbuseIpDb-com",
		host: "aphid",
		target: "AbuseIPDB API v2",
		stage: "Demo of a hand-written Aphid client.",
		href: `${STRAY}/Aphid-AbuseIpDb-com`,
	},
];
