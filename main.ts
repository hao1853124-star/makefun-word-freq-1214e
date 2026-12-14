// Top-10 word frequency sprint.
//
// Reads /input/<id>.in (lowercase a-z words separated by spaces,
// tabs, LFs and CRs), writes the ten most frequent words to
// /output/<id>.out as "word count", count descending, ties in
// ascending byte order.
//
// Speed plan: one regex pass extracts every word (V8 returns sliced
// strings, no per-word copy for short words), a Map counts them
// (safe for the word "constructor" and for hash-colliding words,
// unlike a plain object or a bare hash table), and the top 10 are
// selected without sorting every distinct word: a counting pass
// over the counts finds the 10th-place threshold, then only words
// at or above it are sorted.  The tie list can be large (tens of
// thousands of words sharing one count), but sorting plain a-z
// strings with the default comparator is byte order and fast.
const fs = require('fs');
const f = fs.readdirSync('/input')[0];
const text = fs.readFileSync('/input/' + f, 'latin1');
const counts = new Map();
for (const w of text.match(/[a-z]+/g) || []) {
  counts.set(w, (counts.get(w) || 0) + 1);
}
// Find the threshold count: the count of the 10th word.
let max = 0;
for (const c of counts.values()) if (c > max) max = c;
const freq = new Uint32Array(max + 1);
for (const c of counts.values()) freq[c]++;
let threshold = 1;
let above = 0;
for (let c = max; c >= 1; c--) {
  if (above + freq[c] >= 10) { threshold = c; break; }
  above += freq[c];
}
const winners = [];
const tied = [];
for (const [w, c] of counts) {
  if (c > threshold) winners.push([w, c]);
  else if (c === threshold) tied.push(w);
}
winners.sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
tied.sort();
const top = winners.concat(tied.slice(0, 10 - winners.length).map((w) => [w, threshold]));
fs.writeFileSync(
  '/output/' + f.replace(/\.in$/, '.out'),
  top.map(([w, c]) => w + ' ' + c).join('\n') + (top.length ? '\n' : '')
);
