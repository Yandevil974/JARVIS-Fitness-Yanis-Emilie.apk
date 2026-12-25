// Tablettes et téléphones dont le moteur web n'est plus à jour (Lenovo Tab M10,
// Android 11 livré avec Chromium 83). Chargé avant tout le reste : sans ces
// fonctions, l'appli s'arrête sur un écran blanc. Sans effet sur un appareil à jour.
const define = (target, name, value) => {
  if (!target[name])
    Object.defineProperty(target, name, { value, writable: true, configurable: true, enumerable: false });
};

function at(index) {
  const i = Math.trunc(index) || 0;
  return this[i < 0 ? this.length + i : i];
}
define(Array.prototype, "at", at);
define(String.prototype, "at", at);
define(Object.getPrototypeOf(Uint8Array.prototype), "at", at);

function findLastIndex(test, self) {
  for (let i = this.length - 1; i >= 0; i -= 1) if (test.call(self, this[i], i, this)) return i;
  return -1;
}
define(Array.prototype, "findLastIndex", findLastIndex);
define(Array.prototype, "findLast", function (test, self) {
  return this[findLastIndex.call(this, test, self)];
});
define(Array.prototype, "toSorted", function (compare) { return [...this].sort(compare); });
define(Array.prototype, "toReversed", function () { return [...this].reverse(); });
define(Object, "hasOwn", (object, key) => Object.prototype.hasOwnProperty.call(object, key));
define(String.prototype, "replaceAll", function (search, replacement) {
  if (search instanceof RegExp) {
    if (!search.flags.includes("g")) throw new TypeError("replaceAll exige une expression globale");
    return this.replace(search, replacement);
  }
  const literal = String(search).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return this.replace(new RegExp(literal, "g"), replacement);
});
define(Promise, "any", (items) =>
  new Promise((resolve, reject) => {
    const list = [...items];
    let left = list.length;
    const errors = [];
    if (!left) reject(new Error("Aucune promesse"));
    list.forEach((item, i) =>
      Promise.resolve(item).then(resolve, (error) => {
        errors[i] = error;
        left -= 1;
        if (!left) reject(Object.assign(new Error("Toutes les promesses ont échoué"), { errors }));
      }),
    );
  }),
);

// Copie profonde des données de l'appli : objets simples, tableaux, dates,
// Map, Set, fichiers et tampons.
export function clone(value, seen = new Map()) {
  if (typeof value === "function" || typeof value === "symbol")
    throw new TypeError("Valeur impossible à copier");
  if (value === null || typeof value !== "object") return value;
  if (seen.has(value)) return seen.get(value);
  if (value instanceof Date) return new Date(value.getTime());
  if (value instanceof RegExp) return new RegExp(value.source, value.flags);
  if (typeof Blob !== "undefined" && value instanceof Blob) return value;
  if (value instanceof ArrayBuffer) return value.slice(0);
  if (ArrayBuffer.isView(value))
    return value instanceof DataView ? new DataView(value.buffer.slice(0), value.byteOffset, value.byteLength) : value.slice();
  let copy;
  if (value instanceof Map) {
    copy = new Map();
    seen.set(value, copy);
    value.forEach((v, k) => copy.set(clone(k, seen), clone(v, seen)));
    return copy;
  }
  if (value instanceof Set) {
    copy = new Set();
    seen.set(value, copy);
    value.forEach((v) => copy.add(clone(v, seen)));
    return copy;
  }
  copy = Array.isArray(value) ? new Array(value.length) : {};
  seen.set(value, copy);
  for (const key of Object.keys(value)) copy[key] = clone(value[key], seen);
  return copy;
}
define(globalThis, "structuredClone", (value) => clone(value));

if (typeof crypto !== "undefined")
  define(crypto, "randomUUID", () => {
    const b = crypto.getRandomValues(new Uint8Array(16));
    b[6] = (b[6] & 15) | 64;
    b[8] = (b[8] & 63) | 128;
    const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
    return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
  });

// Chromium 83 ignore « gap » dans les blocs flex : lisible.css ajoute alors les marges.
if (typeof document !== "undefined" && document.documentElement) {
  const probe = document.createElement("div");
  probe.style.cssText = "display:flex;flex-direction:column;row-gap:1px;position:absolute;visibility:hidden";
  probe.append(document.createElement("i"), document.createElement("i"));
  document.documentElement.appendChild(probe);
  if (probe.scrollHeight !== 1) document.documentElement.classList.add("no-flex-gap");
  probe.remove();
}
