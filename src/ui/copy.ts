// Browsers copy MathML one symbol per line. This copies each formula as one piece of text: C = M ⊕ K.
addEventListener('copy', (e) => {
  const from = getSelection();
  if (!from?.rangeCount || !e.clipboardData || (e.target as Element).closest?.('input, textarea')) return;
  const box = document.createElement('div');
  box.append(from.getRangeAt(0).cloneContents());
  const maths = box.querySelectorAll<HTMLElement>('[data-copy]');
  if (!maths.length) return;
  for (const m of maths) m.replaceWith(m.dataset.copy!);
  // innerText keeps the line breaks between blocks, but only for something on the page
  box.style.cssText = 'position:fixed;left:-9999px;width:9999px';
  document.body.append(box);
  e.clipboardData.setData('text/plain', box.innerText);
  e.preventDefault();
  box.remove();
});
