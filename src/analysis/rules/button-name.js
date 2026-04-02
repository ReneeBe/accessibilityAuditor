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
  if (attr.value === null) return false; // bare attribute
  if (attr.value.type === 'StringLiteral') {
    return attr.value.value.trim().length > 0;
  }
  if (attr.value.type === 'JSXExpressionContainer') {
    const expr = attr.value.expression;
    // Accept any non-null, non-undefined expression as potentially having content
    if (expr.type === 'NullLiteral') return false;
    if (expr.type === 'Identifier' && expr.name === 'undefined') return false;
    if (expr.type === 'StringLiteral') return expr.value.trim().length > 0;
    return true; // dynamic expression — assume it has content
  }
  return false;
}

export function buttonName(ast) {
  const issues = [];

  // Collect all JSXElement nodes so we can inspect children
  const elements = [];
  walk(ast, (node) => {
    if (node.type === 'JSXElement') elements.push(node);
  });

  for (const el of elements) {
    const opening = el.openingElement;
    if (
      opening.name.type !== 'JSXIdentifier' ||
      opening.name.name !== 'button'
    )
      continue;

    const hasSpreads = opening.attributes.some(
      (attr) => attr.type === 'JSXSpreadAttribute'
    );
    if (hasSpreads) continue;

    const ariaLabel = getAttr(opening.attributes, 'aria-label');
    const ariaLabelledBy = getAttr(opening.attributes, 'aria-labelledby');

    if (hasNonEmptyStringValue(ariaLabel) || hasNonEmptyStringValue(ariaLabelledBy))
      continue;

    // Check for text content in children
    const hasTextContent = el.children.some((child) => {
      if (child.type === 'JSXText') return child.value.trim().length > 0;
      if (child.type === 'JSXExpressionContainer') {
        const expr = child.expression;
        if (expr.type === 'NullLiteral') return false;
        if (expr.type === 'Identifier' && expr.name === 'undefined') return false;
        return true; // dynamic expression
      }
      if (child.type === 'JSXElement') return true; // nested element (e.g. icon)
      return false;
    });

    if (!hasTextContent) {
      issues.push({
        rule: 'button-name',
        severity: 'error',
        wcag: '4.1.2',
        message:
          'button element must have accessible text (text content, aria-label, or aria-labelledby).',
        line: opening.loc?.start.line ?? null,
        impact:
          'Screen reader users will not know the purpose of this button, making it impossible to interact with meaningfully.',
      });
    }
  }

  return issues;
}
