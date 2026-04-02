import { walk } from '../walker.js';

export function imgAlt(ast) {
  const issues = [];

  walk(ast, (node) => {
    if (node.type !== 'JSXOpeningElement') return;
    if (node.name.type !== 'JSXIdentifier' || node.name.name !== 'img') return;

    const hasSpreads = node.attributes.some(
      (attr) => attr.type === 'JSXSpreadAttribute'
    );
    if (hasSpreads) return;

    const altAttr = node.attributes.find(
      (attr) =>
        attr.type === 'JSXAttribute' &&
        attr.name.type === 'JSXIdentifier' &&
        attr.name.name === 'alt'
    );

    let isInvalid = false;

    if (!altAttr) {
      // No alt attribute at all
      isInvalid = true;
    } else if (altAttr.value === null) {
      // alt={undefined} shorthand (bare attr with no value) — treat as missing
      // Actually alt with no value is alt="" in HTML, which IS valid (decorative).
      // But bare `alt` without a value in JSX is unusual; treat as invalid.
      // Per plan: alt={undefined} and alt={null} are invalid.
      isInvalid = false; // bare alt (no value) acts as alt="" — valid decorative
    } else if (
      altAttr.value.type === 'JSXExpressionContainer'
    ) {
      const expr = altAttr.value.expression;
      // alt={undefined} or alt={null}
      if (
        (expr.type === 'Identifier' && expr.name === 'undefined') ||
        expr.type === 'NullLiteral'
      ) {
        isInvalid = true;
      }
    }
    // alt="" (StringLiteral empty string) is valid decorative — don't flag

    if (isInvalid) {
      issues.push({
        rule: 'img-alt',
        severity: 'error',
        wcag: '1.1.1',
        message: 'img element must have an alt attribute.',
        line: node.loc?.start.line ?? null,
        impact:
          'Screen reader users will hear the image file name or "image" instead of a meaningful description, making content inaccessible.',
      });
    }
  });

  return issues;
}
