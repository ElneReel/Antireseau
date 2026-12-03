/**
 * Renders a crisp SVG QR code into the given container using the vendored `qrcode` generator.
 */
export function renderQrToElement(el: HTMLElement | null, text: string, cellSize = 4): boolean {
  if (!el || !text) return false;
  const qrFactory = (window as any).qrcode;
  if (typeof qrFactory !== 'function') {
    el.innerHTML = `<div class="t-muted" style="font-size:0.74rem;padding:8px;text-align:center;">QR indisponible<br>${text}</div>`;
    return false;
  }
  try {
    const qr = qrFactory(0, 'M');
    qr.addData(text);
    qr.make();
    const svg: string = qr.createSvgTag({ cellSize, margin: 6, scalable: true });
    el.innerHTML = svg;
    const svgEl = el.querySelector('svg');
    if (svgEl) {
      svgEl.style.width = '100%';
      svgEl.style.height = '100%';
      svgEl.style.display = 'block';
    }
    return true;
  } catch {
    el.innerHTML = `<div class="t-muted" style="font-size:0.74rem;padding:8px;">${text}</div>`;
    return false;
  }
}
