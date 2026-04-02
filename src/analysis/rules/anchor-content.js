import { walk } from '../walker.js';

function getAttr(attributes, name) {
  return attributes.find(
    (attr) =>
      attr.type === 'JSXAttribute' &&
      attr.name.type === 'JSXIdentifier' &&
      attr.name.name === name
  );
}

function hasNonEmptyStringValue(attr) {
  if (!attr) return false;
  if (attr.value === null) return false;
  if (attr.value.type === 'StringLiteral') {
    return attr.value.value.trim().length > 0;
  }
  if (attr.value.type === 'JSXExpressionContainer') {
    const expr = attr.value.expression;
    if (expr.type === 'NullLiteral') return false;
    if (expr.type === 'Identifier' && expr.name === 'undefined') return false;
    if (expr.type === 'StringLiteral') return expr.value.trim().length > 0;
    return true;
  }
  return false;
}

export function anchorContent(ast) {
  const issues = [];

  const elements = [];
  walk(ast, (node) => {
    if (node.type === 'JSXElement') elements.push(node);
  });

  for (const el of elements) {
    const opening = el.openingElement;
    if (
      opening.name.type !== 'JSXIdentifier' ||
      opening.name.name !== 'a'
    )
      continue;

    const hasSpreads = opening.attributes.some(
      (attr) => attr.type === 'JSXSpreadAttribute'
    );
    if (hasSpreads) continue;

    const ariaLabel = getAttr(opening.attributes, 'aria-label');
    if (hasNonEmptyStringValue(ariaLabel)) continue;

    const hasTextContent = el.children.some((child) => {
      if (child.type === 'JSXText') return child.value.trim().length > 0;
      if (child.type === 'JSXExpressionContainer') {
        const expr = child.expression;
        if (expr.type === 'NullLiteral') return false;
        if (expr.type === 'Identifier' && expr.name === 'undefined') return false;
        return true;
      }
      if (child.type === 'JSXElement') return true;
      return false;
    });

    if (!hasTextContent) {
      issues.push({
        rule: 'anchor-content',
        severity: 'error',
        wcag: '2.4.4',
        message:
          'Anchor element must have accessible text content or an aria-label.',
        line: opening.loc?.start.line ?? null,
        impact:
          'Screen reader users cannot determine the link destination, making navigation impossible.',
      });
    }
  }

  return issues;
}
