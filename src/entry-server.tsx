// Built with `vite build --ssr` and run by scripts/prerender.ts, which writes
// the page's HTML. Nothing here touches the disk or the DOM.

import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import App from "./App";

export const render = (): string =>
	renderToString(
		<StrictMode>
			<App />
		</StrictMode>,
	);
