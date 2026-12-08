// Sorts the words inside each "# Group" section of the passphrase word list and
// removes repeated words within that section. Headers and blank separator lines
// stay where they are. Words that differ only in capitalization are not duplicates.

import { readFileSync, writeFileSync } from 'node:fs';

const path = new URL('../src/routes/password-generators/words.txt', import.meta.url);

const raw = readFileSync(path, 'utf8');
const eol = raw.includes('\r\n') ? '\r\n' : '\n';

const out = [];
let group = [];

function flush() {
	const unique = [...new Set(group)];
	unique.sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }));
	out.push(...unique);
	group = [];
}

for (const line of raw.split(/\r?\n/)) {
	if (line.startsWith('#')) {
		flush();
		out.push(line);
	} else if (line.trim() === '') {
		flush();
		out.push('');
	} else {
		group.push(line);
	}
}
flush();

writeFileSync(path, out.join(eol));
console.log(`Sorted word groups in ${path.pathname}`);
