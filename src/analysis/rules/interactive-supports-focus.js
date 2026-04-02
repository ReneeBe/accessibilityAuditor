import { walk } from '../walker.js';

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

export function interactiveSupportsFocus(ast) {
  const issues = [];

  walk(ast, (node) => {
    if (node.type !== 'JSXOpeningElement') return;

    const nameNode = node.name;
    if (nameNode.type !== 'JSXIdentifier') return;
    const tagName = nameNode.name;
    if (tagName[0] === tagName[0].toUpperCase() && tagName[0] !== tagName[0].toLowerCase()) return;

    if (INTERACTIVE_TAGS.has(tagName)) return;

    const hasSpreads = node.attributes.some(
      (attr) => attr.type === 'JSXSpreadAttribute'
    );
    if (hasSpreads) return;

    if (!hasAttr(node.attributes, 'onClick')) return;

    const hasTabIndex = hasAttr(node.attributes, 'tabIndex');
    const hasRole = hasAttr(node.attributes, 'role');

    if (!hasTabIndex && !hasRole) {
      issues.push({
        rule: 'interactive-supports-focus',
        severity: 'error',
        wcag: '2.1.1',
        message: `<${tagName}> has onClick but is missing tabIndex and role, making it unreachable by keyboard.`,
        line: node.loc?.start.line ?? null,
        impact:
          'Keyboard users cannot focus this element and will be unable to activate the click handler.',
      });
    }
  });

  return issues;
}
