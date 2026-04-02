import { walk } from '../walker.js';

export function noPositiveTabindex(ast) {
  const issues = [];

  walk(ast, (node) => {
    if (node.type !== 'JSXOpeningElement') return;

    const tabIndexAttr = node.attributes.find(
      (attr) =>
        attr.type === 'JSXAttribute' &&
        attr.name.type === 'JSXIdentifier' &&
        attr.name.name === 'tabIndex'
    );

    if (!tabIndexAttr || tabIndexAttr.value === null) return;

    let value = null;

    if (tabIndexAttr.value.type === 'StringLiteral') {
      value = parseInt(tabIndexAttr.value.value, 10);
    } else if (tabIndexAttr.value.type === 'JSXExpressionContainer') {
      const expr = tabIndexAttr.value.expression;
      if (expr.type === 'NumericLiteral') {
        value = expr.value;
      } else if (expr.type === 'StringLiteral') {
        value = parseInt(expr.value, 10);
      } else if (
        expr.type === 'UnaryExpression' &&
        expr.operator === '-' &&
        expr.argument.type === 'NumericLiteral'
      ) {
        value = -expr.argument.value;
      }
    }

    if (value !== null && !isNaN(value) && value > 0) {
      const tagName =
        node.name.type === 'JSXIdentifier' ? node.name.name : 'element';
      issues.push({
        rule: 'no-positive-tabindex',
        severity: 'warning',
        wcag: '2.4.3',
        message: `tabIndex="${value}" creates a custom tab order that disrupts the natural focus flow.`,
        line: node.loc?.start.line ?? null,
        impact:
          'Positive tabIndex values disrupt the natural reading order for keyboard users, causing confusing navigation.',
      });
    }
  });

  return issues;
}
