/** Cuts a picture into its outermost elements. */
export function pieces(art: string): string[] {
  const out: string[] = [];
  let depth = 0,
    start = 0;
  for (let i = art.indexOf('<'); i >= 0; i = art.indexOf('<', i)) {
    const close = art[i + 1] === '/',
      end = art.indexOf('>', i);
    if (close) depth--;
    else if (art[end - 1] !== '/') depth++;
    i = end + 1;
    if (!depth) {
      out.push(art.slice(start, i));
      start = i;
    }
  }
  return out;
}

const parse = (html: string) => {
  const box = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  box.innerHTML = html;
  return box.childNodes;
};

/** Shows a list of pieces inside an SVG element, touching only the ones that differ from what is there. */
export function patch(into: Element, old: string[], now: string[]) {
  let a = 0,
    end = 0;
  while (a < old.length && a < now.length && old[a] === now[a]) a++;
  while (end < old.length - a && end < now.length - a && old[old.length - 1 - end] === now[now.length - 1 - end]) end++;
  const nodes = [...into.childNodes].slice(a, old.length - end),
    fresh = now.slice(a, now.length - end);
  if (nodes.length !== fresh.length) {
    const after = into.childNodes[old.length - end] ?? null;
    nodes.forEach((n) => n.remove());
    [...parse(fresh.join(''))].forEach((n) => into.insertBefore(n, after));
    return;
  }
  const changed = nodes.filter((_, i) => old[a + i] !== fresh[i]);
  const made = [...parse(fresh.filter((f, i) => old[a + i] !== f).join(''))];
  changed.forEach((n, i) => n.replaceWith(made[i]));
}
