/**
 * Recursive AST visitor.
 * Calls visitor(node, parent) for every node in the tree.
 */
export function walk(node, visitor, parent = null) {
  if (!node || typeof node !== 'object') return;

  if (Array.isArray(node)) {
    node.forEach((child) => walk(child, visitor, parent));
    return;
  }

  if (!node.type) return;

  visitor(node, parent);

  for (const key of Object.keys(node)) {
    if (key === 'type' || key === 'loc' || key === 'start' || key === 'end') continue;
    const child = node[key];
    if (child && typeof child === 'object') {
      walk(child, visitor, node);
    }
  }
}
