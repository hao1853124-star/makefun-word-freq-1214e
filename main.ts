// Top-10 word frequency sprint.
//
// Reads /input/<id>.in (lowercase a-z words separated by spaces,
// tabs, LFs and CRs), writes the ten most frequent words to
// /output/<id>.out as "word count", count descending, ties in
// ascending byte order.
//
// Speed plan: scan the raw bytes once, slicing each a-z run out of
// the latin1 text (measured ~35ms vs ~56ms for a regex match on
// the 1.37MB practice test), count in a Map (safe for the word
// "constructor" and for hash-colliding words, unlike a plain
// object or a bare hash table), and select the top 10 without
// sorting every distinct word: a counting pass over the counts
// finds the 10th-place threshold, then only words at or above it
// are sorted.  The tie list can be large (tens of thousands of
// words sharing one count), but sorting plain a-z strings with
// the default comparator is byte order and fast.
const fs = require('fs');
const f = fs.readdirSync('/input')[0];
const buf = fs.readFileSync('/input/' + f);
const text = buf.toString('latin1');
const counts = new Map();
let start = -1;
for (let i = 0; i <= buf.length; i++) {
  const c = i < buf.length ? buf[i] : 32;
  if (c >= 97 && c <= 122) {
    if (start < 0) start = i;
  } else if (start >= 0) {
    const w = text.slice(start, i);
    counts.set(w, (counts.get(w) || 0) + 1);
    start = -1;
  }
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
