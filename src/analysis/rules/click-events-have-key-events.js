import { walk } from '../walker.js';

// Interactive elements that natively handle keyboard events
const INTERACTIVE_TAGS = new Set([
  'a', 'button', 'input', 'select', 'textarea', 'option',
  'optgroup', 'details', 'summary',
]);

function hasAttr(attributes, name) {
  return attributes.some(
    (attr) =>
      attr.type === 'JSXAttribute' &&
      attr.name.type === 'JSXIdentifier' &&
      attr.name.name === name
  );
}

export function clickEventsHaveKeyEvents(ast) {
  const issues = [];

  walk(ast, (node) => {
    if (node.type !== 'JSXOpeningElement') return;

    const nameNode = node.name;
    // Skip component tags (uppercase) and member expressions
    if (nameNode.type !== 'JSXIdentifier') return;
    const tagName = nameNode.name;
    if (tagName[0] === tagName[0].toUpperCase() && tagName[0] !== tagName[0].toLowerCase()) return;

    // Skip natively interactive elements
    if (INTERACTIVE_TAGS.has(tagName)) return;

    const hasSpreads = node.attributes.some(
      (attr) => attr.type === 'JSXSpreadAttribute'
    );
    if (hasSpreads) return;

    if (!hasAttr(node.attributes, 'onClick')) return;

    const hasKeyHandler =
      hasAttr(node.attributes, 'onKeyDown') ||
      hasAttr(node.attributes, 'onKeyPress') ||
      hasAttr(node.attributes, 'onKeyUp');

    if (!hasKeyHandler) {
      issues.push({
        rule: 'click-events-have-key-events',
        severity: 'warning',
        wcag: '2.1.1',
        message: `<${tagName}> has an onClick handler but no keyboard event handler (onKeyDown, onKeyPress, or onKeyUp).`,
        line: node.loc?.start.line ?? null,
        impact:
          'Keyboard-only users and users of assistive technologies that emulate keyboards cannot trigger this interaction.',
      });
    }
  });

  return issues;
}
