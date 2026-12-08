type Pref = string | number | boolean;

// Widens literal defaults (false -> boolean) so loaded values keep their broad type.
type Widen<T> = {
	[K in keyof T]: T[K] extends boolean
		? boolean
		: T[K] extends string
			? string
			: T[K] extends number
				? number
				: T[K];
};

// Returns the saved preferences merged over the defaults. Only keys that exist in
// the defaults and hold a value of the same type are kept, so stale or corrupt
// data falls back to the default for that key.
export function loadPrefs<T extends Record<string, Pref>>(key: string, defaults: T): Widen<T> {
	try {
		const raw = localStorage.getItem(key);
		if (!raw) return defaults as Widen<T>;
		const saved: Record<string, unknown> = JSON.parse(raw);
		const result = { ...defaults } as Widen<T>;
		for (const name of Object.keys(defaults) as (keyof T)[]) {
			if (typeof saved[name as string] === typeof defaults[name]) {
				result[name] = saved[name as string] as Widen<T>[keyof T];
			}
		}
		return result;
	} catch {
		return defaults as Widen<T>;
	}
}

export function savePrefs(key: string, prefs: Record<string, Pref>): void {
	try {
		localStorage.setItem(key, JSON.stringify(prefs));
	} catch {
		// Storage can be unavailable (private window, blocked site data). The settings
		// then last only until the page is reloaded.
	}
}
