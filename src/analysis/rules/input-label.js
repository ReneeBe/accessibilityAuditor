import { walk } from '../walker.js';

function getAttr(attributes, name) {
  return attributes.find(
    (attr) =>
      attr.type === 'JSXAttribute' &&
      attr.name.type === 'JSXIdentifier' &&
      attr.name.name === name
  );
}

function hasNonEmptyValue(attr) {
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

// Input types that don't need labels
const UNLABELED_INPUT_TYPES = new Set(['hidden', 'submit', 'reset', 'button', 'image']);

export function inputLabel(ast) {
  const issues = [];

  walk(ast, (node) => {
    if (node.type !== 'JSXOpeningElement') return;

    const nameNode = node.name;
    if (nameNode.type !== 'JSXIdentifier') return;
    const tagName = nameNode.name;

    const hasSpreads = node.attributes.some(
      (attr) => attr.type === 'JSXSpreadAttribute'
    );
    if (hasSpreads) return;

    if (tagName === 'input') {
      const typeAttr = getAttr(node.attributes, 'type');
      if (typeAttr && typeAttr.value?.type === 'StringLiteral') {
        if (UNLABELED_INPUT_TYPES.has(typeAttr.value.value.toLowerCase())) return;
      }

      const idAttr = getAttr(node.attributes, 'id');
      const ariaLabel = getAttr(node.attributes, 'aria-label');
      const ariaLabelledBy = getAttr(node.attributes, 'aria-labelledby');

      const hasId = hasNonEmptyValue(idAttr);
      const hasAriaLabel = hasNonEmptyValue(ariaLabel);
      const hasAriaLabelledBy = hasNonEmptyValue(ariaLabelledBy);

      if (!hasId && !hasAriaLabel && !hasAriaLabelledBy) {
        issues.push({
          rule: 'input-label',
          severity: 'error',
          wcag: '1.3.1',
          message:
            'input element must have an associated label (via id+label, aria-label, or aria-labelledby).',
          line: node.loc?.start.line ?? null,
          impact:
            'Screen reader users will not know the purpose of this form field.',
        });
      }
    }

    if (tagName === 'label') {
      const htmlForAttr = getAttr(node.attributes, 'htmlFor');
      if (!hasNonEmptyValue(htmlForAttr)) {
        issues.push({
          rule: 'input-label',
          severity: 'warning',
          wcag: '1.3.1',
          message: 'label element should have a htmlFor attribute linking it to a form control.',
          line: node.loc?.start.line ?? null,
          impact:
            'Without htmlFor, clicking the label may not focus the associated input, reducing usability for motor-impaired users.',
        });
      }
    }
  });

  return issues;
}
