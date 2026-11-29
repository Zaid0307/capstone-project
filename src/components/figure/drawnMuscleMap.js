// The drawn muscle map of the graphics team (E123, D78): an SVG per figure and
// view whose regions are <path data-region="<id>"> (ids in muscleRegions.js).
// The file is loaded and taken apart here, keeping only what a drawing needs:
// <g> and <path> with geometry and plain colors. No scripts, links, styles,
// images or event attributes get through; the app draws the result itself.

const ELEMENTS = new Set(['g', 'path']);
const PLAIN_VALUE = /^(?:#[0-9a-fA-F]{3,8}|[a-zA-Z]+|-?[0-9.]+%?|none)$/;
const TRANSFORM = /^[a-zA-Z0-9.,()\s-]+$/;
const PATH_DATA = /^[MmLlHhVvCcSsQqTtAaZz0-9.,\s+eE-]+$/;
const REGION_ID = /^[a-z][a-z0-9_]{1,60}$/;
const STYLE_ATTRIBUTES = ['fill', 'stroke', 'stroke-width', 'opacity', 'fill-opacity', 'stroke-opacity', 'fill-rule', 'stroke-linejoin'];

function cleanAttributes(element) {
  const attributes = {};
  const transform = element.getAttribute('transform');
  if (transform && TRANSFORM.test(transform)) attributes.transform = transform;
  if (element.localName === 'path') {
    const d = element.getAttribute('d');
    if (!d || !PATH_DATA.test(d)) return null;
    attributes.d = d;
    const region = element.getAttribute('data-region');
    if (region && REGION_ID.test(region)) attributes.region = region;
  }
  for (const name of STYLE_ATTRIBUTES) {
    const value = element.getAttribute(name);
    if (value && PLAIN_VALUE.test(value.trim())) attributes[name] = value.trim();
  }
  return attributes;
}

function cleanNode(element) {
  if (!ELEMENTS.has(element.localName)) return null;
  const attributes = cleanAttributes(element);
  if (!attributes) return null;
  const children = element.localName === 'g' ? [...element.children].map(cleanNode).filter(Boolean) : [];
  return { type: element.localName, attributes, children };
}

// { viewBox, nodes, regions } from the SVG text, or null when it is no usable drawing.
export function parseMuscleSvg(text) {
  if (typeof text !== 'string' || text.length > 2_000_000) return null;
  const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
  const root = doc.documentElement;
  if (!root || root.localName !== 'svg' || doc.getElementsByTagName('parsererror').length) return null;
  const viewBox = root.getAttribute('viewBox');
  if (!viewBox || !/^-?[0-9.]+(?:[\s,]+-?[0-9.]+){3}$/.test(viewBox.trim())) return null;
  const nodes = [...root.children].map(cleanNode).filter(Boolean);
  const regions = new Set();
  const collect = node => {
    if (node.attributes.region) regions.add(node.attributes.region);
    node.children.forEach(collect);
  };
  nodes.forEach(collect);
  return regions.size ? { viewBox: viewBox.trim(), nodes, regions: [...regions] } : null;
}

const cache = new Map();

// Loads and parses a drawn map once per address; resolves to null when it fails.
export function loadMuscleSvg(url, fetchImpl = globalThis.fetch) {
  if (!cache.has(url)) {
    cache.set(
      url,
      (fetchImpl ? fetchImpl(url) : Promise.reject(new Error('no fetch')))
        .then(response => (response.ok ? response.text() : null))
        .then(parseMuscleSvg)
        .catch(() => null)
    );
  }
  return cache.get(url);
}

export function clearMuscleSvgCache() {
  cache.clear();
}
