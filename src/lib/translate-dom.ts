// Google Translate takes React's text nodes off the page and puts <font> elements in their
// place. React does not know this: a later update then fails or leaves old text behind.
// These changes remember which <font> stands in for which text, and act on it instead.
let patched = false;

export function patchDomForTranslate() {
  if (patched) return;
  patched = true;
  const standIn = new WeakMap<Node, Node>();
  const { appendChild, insertBefore, removeChild, replaceChild } = Node.prototype;
  const isFont = (n: Node | null) => n?.nodeName === "FONT";
  /** The element shown in place of a text that is off the page. */
  const shown = (parent: Node, node: Node) => {
    const font = standIn.get(node);
    return font?.parentNode === parent ? font : null;
  };

  /** Google marks an element it has translated and then ignores anything added to it. Without the mark it looks again. */
  const lookAgain = (parent: Node, added: Node) => {
    if (isFont(added)) return;
    for (const key of Object.getOwnPropertyNames(parent)) if (key.startsWith("_gt_")) Reflect.deleteProperty(parent, key);
  };

  Node.prototype.appendChild = function <T extends Node>(this: Node, node: T): T {
    lookAgain(this, node);
    return appendChild.call(this, node) as T;
  };
  Node.prototype.insertBefore = function <T extends Node>(this: Node, node: T, before: Node | null): T {
    if (before && before.parentNode !== this) before = shown(this, before);
    if (before?.nodeType === Node.TEXT_NODE && isFont(node)) standIn.set(before, node);
    lookAgain(this, node);
    return insertBefore.call(this, node, before) as T;
  };
  Node.prototype.replaceChild = function <T extends Node>(this: Node, node: Node, old: T): T {
    if (old.nodeType === Node.TEXT_NODE && isFont(node)) standIn.set(old, node);
    return replaceChild.call(this, node, old) as T;
  };
  Node.prototype.removeChild = function <T extends Node>(this: Node, node: T): T {
    if (node.parentNode === this) return removeChild.call(this, node) as T;
    const font = shown(this, node);
    if (font) removeChild.call(this, font);
    return node;
  };
  const value = Object.getOwnPropertyDescriptor(Node.prototype, "nodeValue")!;
  Object.defineProperty(Node.prototype, "nodeValue", {
    ...value,
    set(this: Node, text: string | null) {
      value.set!.call(this, text);
      // Put the new text back on the page. Google sees the change and translates it.
      const font = this.parentNode ? null : standIn.get(this);
      if (font?.parentNode) {
        lookAgain(font.parentNode, this);
        replaceChild.call(font.parentNode, this, font);
      }
    },
  });
}
