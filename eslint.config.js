import tseslint from "typescript-eslint";

export default [
	{
		ignores: ["dist/**", "dist-ssr/**", "node_modules/**"],
	},
	{
		files: ["**/*.{js,mjs,cjs,ts,tsx}"],
		languageOptions: {
			parser: tseslint.parser,
		},
		rules: {
			quotes: ["error", "double"],
			indent: ["error", "tab"],
			"no-tabs": "off",
		},
	},
];
