import { analyze as analyzeJS } from './javascript.mjs';
import { analyze as analyzePython } from './python.mjs';
import { analyze as analyzeJava } from './java.mjs';
import { analyze as analyzeCpp } from './cpp.mjs';
import { analyze as analyzeC } from './c.mjs';

const ANALYZERS = {
  javascript: analyzeJS,
  python: analyzePython,
  java: analyzeJava,
  cpp: analyzeCpp,
  c: analyzeC,
};

export function analyze(code, language) {
  const lines = code.split('\n');
  const fn = ANALYZERS[language];
  if (!fn) {
    return {
      hasIssues: false,
      issues: [],
      fixedCode: code,
      improvements: ['Rule-based analysis not available for this language'],
      explanation: 'Language not supported.',
    };
  }
  return fn({ code, lines });
}
