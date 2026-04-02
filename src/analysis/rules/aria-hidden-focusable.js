import { walk } from '../walker.js';

const FOCUSABLE_TAGS = new Set([
  'a', 'button', 'input', 'select', 'textarea', 'details', 'summary',
]);

function isAriaHiddenTrue(attributes) {
  return attributes.some((attr) => {
    if (attr.type !== 'JSXAttribute') return false;
    if (attr.name.type !== 'JSXIdentifier' || attr.name.name !== 'aria-hidden') return false;
    if (!attr.value) return false;

    // aria-hidden="true"
    if (attr.value.type === 'StringLiteral' && attr.value.value === 'true') return true;

    // aria-hidden={true}
    if (
      attr.value.type === 'JSXExpressionContainer' &&
      attr.value.expression.type === 'BooleanLiteral' &&
      attr.value.expression.value === true
    )
      return true;

    return false;
  });
}

function hasPositiveTabIndex(attributes) {
  const tabIndexAttr = attributes.find(
    (attr) =>
      attr.type === 'JSXAttribute' &&
      attr.name.type === 'JSXIdentifier' &&
      attr.name.name === 'tabIndex'
  );
  if (!tabIndexAttr || tabIndexAttr.value === null) return false;

  if (tabIndexAttr.value.type === 'StringLiteral') {
    const v = parseInt(tabIndexAttr.value.value, 10);
    return !isNaN(v) && v >= 0;
  }
  if (tabIndexAttr.value.type === 'JSXExpressionContainer') {
    const expr = tabIndexAttr.value.expression;
    if (expr.type === 'NumericLiteral') return expr.value >= 0;
    if (expr.type === 'StringLiteral') {
      const v = parseInt(expr.value, 10);
      return !isNaN(v) && v >= 0;
    }
  }
  return false;
}

/**
 * Check if a JSXElement subtree contains any focusable element.
 */
function hasFocusableDescendant(element) {
  let found = false;
  walk(element, (node) => {
    if (found) return;
    if (node.type !== 'JSXOpeningElement') return;
    if (node.name.type !== 'JSXIdentifier') return;
    const tag = node.name.name;

    const hasSpreads = node.attributes.some((a) => a.type === 'JSXSpreadAttribute');
    if (hasSpreads) return;

    if (FOCUSABLE_TAGS.has(tag)) {
      // <a> is only focusable with an href
      if (tag === 'a') {
        const hasHref = node.attributes.some(
          (a) =>
            a.type === 'JSXAttribute' &&
            a.name.name === 'href' &&
            a.value !== null
        );
        if (hasHref) found = true;
      } else {
        found = true;
      }
    }

    // Any element with tabIndex >= 0 is focusable
    if (hasPositiveTabIndex(node.attributes)) found = true;
  });
  return found;
}

export function ariaHiddenFocusable(ast) {
  const issues = [];

  const elements = [];
  walk(ast, (node) => {
    if (node.type === 'JSXElement') elements.push(node);
  });

  for (const el of elements) {
    const opening = el.openingElement;

    const hasSpreads = opening.attributes.some(
      (a) => a.type === 'JSXSpreadAttribute'
    );
    if (hasSpreads) continue;

    if (!isAriaHiddenTrue(opening.attributes)) continue;

    // Check if the element itself is focusable
    const selfTag =
      opening.name.type === 'JSXIdentifier' ? opening.name.name : null;
    let selfFocusable = false;
    if (selfTag && FOCUSABLE_TAGS.has(selfTag)) {
      if (selfTag === 'a') {
        const hasHref = opening.attributes.some(
          (a) =>
            a.type === 'JSXAttribute' &&
            a.name.name === 'href' &&
            a.value !== null
        );
        if (hasHref) selfFocusable = true;
      } else {
        selfFocusable = true;
      }
    }
    if (hasPositiveTabIndex(opening.attributes)) selfFocusable = true;

    const focusableChild = hasFocusableDescendant({ ...el, children: el.children });

    if (selfFocusable || focusableChild) {
      issues.push({
        rule: 'aria-hidden-focusable',
        severity: 'error',
        wcag: '1.3.1',
        message:
          'aria-hidden="true" element contains or is a focusable element, which will be invisible to screen readers but reachable by keyboard.',
        line: opening.loc?.start.line ?? null,
        impact:
          'Keyboard users can focus the element but screen reader users will receive no announcement, creating a confusing and inaccessible experience.',
      });
    }
  }

  return issues;
}
