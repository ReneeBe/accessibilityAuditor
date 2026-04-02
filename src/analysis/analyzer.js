import * as BabelParser from '@babel/parser';
import { rules } from './index.js';

/**
 * Parses JSX code and runs all accessibility rules against the AST.
 *
 * @param {string} code - JSX source code to analyze
 * @returns {{ issues: Issue[], parseError: string | null }}
 */
export function analyze(code) {
  let ast;
  try {
    ast = BabelParser.parse(code, {
      sourceType: 'module',
      plugins: ['jsx'],
      errorRecovery: false,
    });
  } catch (err) {
    return {
      issues: [],
      parseError: err.message ?? 'Unknown parse error',
    };
  }

  const issues = rules
    .flatMap((rule) => {
      try {
        return rule(ast);
      } catch {
        return [];
      }
    })
    .sort((a, b) => (a.line ?? Infinity) - (b.line ?? Infinity));

  return { issues, parseError: null };
}
