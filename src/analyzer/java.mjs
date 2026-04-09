export function analyze({ code }) {
  return { hasIssues: false, issues: [], fixedCode: code, improvements: [], explanation: '' };
}
