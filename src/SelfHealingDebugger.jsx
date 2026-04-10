import React, { useState, useRef } from 'react';
import Editor from '@monaco-editor/react';
import {
  Zap, Code, CheckCircle, AlertTriangle,
  Copy, ChevronDown, ChevronUp, Github, Loader2,
} from 'lucide-react';
import { analyze } from './analyzer/index.mjs';

const SEVERITY_STYLES = {
  critical: { border: '#f85149', bg: '#3d000044', badge: '#f85149', text: '#ff7b72' },
  high:     { border: '#d29922', bg: '#2d1f0044', badge: '#d29922', text: '#e3b341' },
  medium:   { border: '#58a6ff', bg: '#001d3d44', badge: '#58a6ff', text: '#79c0ff' },
  low:      { border: '#8b949e', bg: '#1c212844', badge: '#8b949e', text: '#b1bac4' },
};

const TYPE_ICONS = {
  syntax: '🔴', logic: '🟡', runtime: '🟠', performance: '🔵', security: '🛡️', error: '🟠', style: '🔵',
};

const LANGUAGES = [
  { id: 'python',     label: 'Python',     emoji: '🐍' },
  { id: 'javascript', label: 'JavaScript', emoji: '⚡' },
  { id: 'java',       label: 'Java',       emoji: '☕' },
  { id: 'cpp',        label: 'C++',        emoji: '⚙' },
  { id: 'c',          label: 'C',          emoji: '⚙' },
];

const EXAMPLE_CODE = {
  python: `def calculate_average(numbers):
    total = 0
    for num in numbers:
        total += num
    return total / len(numbers)

result = calculate_average([])
print(result)`,
  javascript: `function findMax(arr) {
    var max = arr[0];
    for (let i = 1; i <= arr.length; i++) {
        if (arr[i] > max) {
            max = arr[i];
        }
    }
    return max;
}

console.log(findMax([1, 5, 3, 9, 2]));`,
  java: `public class Calculator {
    public static void main(String[] args) {
        int result = divide(10, 0);
        System.out.println(result);
    }
    public static int divide(int a, int b) {
        return a / b;
    }
}`,
  cpp: `#include <iostream>
using namespace std;

int main() {
    int arr[5] = {1, 2, 3, 4, 5};
    for(int i = 0; i <= 5; i++) {
        cout << arr[i] << endl;
    }
    return 0;
}`,
  c: `#include <stdio.h>

int main() {
    int *ptr;
    *ptr = 10;
    printf("%d", *ptr);
    return 0;
}`,
};

export default function SelfHealingDebugger() {
  const [code, setCode]               = useState('');
  const [language, setLanguage]       = useState('python');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis]       = useState(null);
  const [openIssues, setOpenIssues]   = useState({});
  const [toast, setToast]             = useState(null);
  const editorRef = useRef(null);
  const monacoRef = useRef(null);
  const decorRef  = useRef([]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2000);
  };

  const clearDecorations = () => {
    if (editorRef.current) {
      decorRef.current = editorRef.current.deltaDecorations(decorRef.current, []);
    }
  };

  const applyDecorations = (issues) => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;
    if (!editor || !monaco) return;
    const decorations = issues
      .filter(i => i.line)
      .map(issue => ({
        range: new monaco.Range(issue.line, 1, issue.line, 1),
        options: {
          isWholeLine: true,
          className: `issue-${issue.severity}`,
          overviewRuler: {
            color: SEVERITY_STYLES[issue.severity]?.border || '#f85149',
            position: monaco.editor.OverviewRulerLane.Right,
          },
        },
      }));
    decorRef.current = editor.deltaDecorations(decorRef.current, decorations);
  };

  const runAnalysis = () => {
    if (!code.trim()) return;
    setIsAnalyzing(true);
    setAnalysis(null);
    setOpenIssues({});
    clearDecorations();
    setTimeout(() => {
      const result = analyze(code, language);
      setAnalysis(result);
      setIsAnalyzing(false);
      if (result.issues?.length > 0) {
        setTimeout(() => applyDecorations(result.issues), 80);
      }
    }, 600);
  };

  const applyFix = () => {
    if (analysis?.fixedCode) {
      setCode(analysis.fixedCode);
      setAnalysis(null);
      setOpenIssues({});
      clearDecorations();
    }
  };

  const switchLanguage = (lang) => {
    setLanguage(lang);
    setAnalysis(null);
    setOpenIssues({});
    clearDecorations();
  };

  const copyText = (text) => {
    navigator.clipboard.writeText(text).then(() => showToast('Copied!'));
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#0d1117', color: '#e6edf3', fontFamily: 'Inter, system-ui, sans-serif', display: 'flex', flexDirection: 'column' }}>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        html, body, #root { height: 100%; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:0.35; } }
        @keyframes scanBar { from { width:0; } to { width:100%; } }
        .issue-critical { background-color: #f8514918 !important; }
        .issue-high     { background-color: #d2992218 !important; }
        .issue-medium   { background-color: #58a6ff18 !important; }
        .issue-low      { background-color: #8b949e18 !important; }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: #0d1117; }
        ::-webkit-scrollbar-thumb { background: #30363d; border-radius: 3px; }
      `}</style>

      {/* Toast */}
      {toast && (
        <div style={{ position: 'fixed', top: 16, right: 16, zIndex: 9999, backgroundColor: '#3fb950', color: '#0d1117', padding: '8px 16px', borderRadius: 8, fontWeight: 600, fontSize: 13, boxShadow: '0 4px 16px rgba(0,0,0,0.5)' }}>
          {toast}
        </div>
      )}

      {/* ── Topbar ─────────────────────────────────────────────────────────── */}
      <header style={{ height: 56, backgroundColor: '#161b22', borderBottom: '1px solid #30363d', display: 'flex', alignItems: 'center', padding: '0 20px', gap: 20, position: 'sticky', top: 0, zIndex: 100, flexShrink: 0 }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          <div style={{ width: 28, height: 28, backgroundColor: '#f0883e', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Zap size={15} color="#0d1117" />
          </div>
          <span style={{ fontWeight: 700, fontSize: 14, letterSpacing: '-0.3px', whiteSpace: 'nowrap' }}>Self-Healing Debugger</span>
        </div>

        {/* Language tabs */}
        <div style={{ display: 'flex', gap: 2, flex: 1, justifyContent: 'center', overflow: 'auto' }}>
          {LANGUAGES.map(lang => (
            <button
              key={lang.id}
              onClick={() => switchLanguage(lang.id)}
              style={{ padding: '5px 12px', borderRadius: 6, fontSize: 12, fontWeight: 500, cursor: 'pointer', border: 'none', transition: 'all 0.15s', backgroundColor: language === lang.id ? '#1f6feb' : 'transparent', color: language === lang.id ? '#fff' : '#8b949e', whiteSpace: 'nowrap' }}
            >
              {lang.emoji} {lang.label}
            </button>
          ))}
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          <a href="https://github.com/pankajsingh619/self-healing-debugger" target="_blank" rel="noopener noreferrer" style={{ color: '#8b949e', display: 'flex', alignItems: 'center', padding: 4 }}>
            <Github size={18} />
          </a>
          <button
            onClick={runAnalysis}
            disabled={isAnalyzing || !code.trim()}
            style={{ padding: '6px 14px', borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: code.trim() && !isAnalyzing ? 'pointer' : 'not-allowed', border: 'none', backgroundColor: code.trim() && !isAnalyzing ? '#238636' : '#21262d', color: code.trim() && !isAnalyzing ? '#fff' : '#484f58', display: 'flex', alignItems: 'center', gap: 5, transition: 'all 0.15s' }}
          >
            {isAnalyzing
              ? <><Loader2 size={13} style={{ animation: 'spin 1s linear infinite' }} /> Analyzing...</>
              : <><Zap size={13} /> Analyze</>}
          </button>
        </div>
      </header>

      {/* ── Main panels ─────────────────────────────────────────────────────── */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden', height: 'calc(100vh - 56px)' }}>

        {/* Left — Editor */}
        <div style={{ width: '45%', borderRight: '1px solid #30363d', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '10px 14px', borderBottom: '1px solid #30363d', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#8b949e' }}>
              <Code size={13} /><span>editor</span>
            </div>
            <button
              onClick={() => { setCode(EXAMPLE_CODE[language] || ''); setAnalysis(null); setOpenIssues({}); clearDecorations(); }}
              style={{ fontSize: 11, padding: '3px 9px', borderRadius: 5, cursor: 'pointer', border: '1px solid #30363d', backgroundColor: '#21262d', color: '#8b949e' }}
            >
              Load Example
            </button>
          </div>
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <Editor
              height="100%"
              language={language === 'cpp' ? 'cpp' : language === 'c' ? 'c' : language}
              value={code}
              onChange={val => setCode(val || '')}
              theme="vs-dark"
              options={{ minimap: { enabled: false }, fontSize: 14, fontFamily: '"JetBrains Mono", "Fira Code", ui-monospace, monospace', scrollBeyondLastLine: false, padding: { top: 12 }, glyphMargin: true, lineNumbers: 'on', smoothScrolling: true }}
              onMount={(editor, monaco) => { editorRef.current = editor; monacoRef.current = monaco; }}
            />
          </div>
        </div>

        {/* Right — Results */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div style={{ padding: '10px 14px', borderBottom: '1px solid #30363d', display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#8b949e', flexShrink: 0 }}>
            <CheckCircle size={13} /><span>analysis results</span>
            {analysis && (
              <span style={{ marginLeft: 'auto', fontSize: 11, padding: '2px 8px', borderRadius: 10, backgroundColor: analysis.hasIssues ? '#3d000066' : '#0d2d0d66', color: analysis.hasIssues ? '#f85149' : '#3fb950', border: `1px solid ${analysis.hasIssues ? '#f8514933' : '#3fb95033'}` }}>
                {analysis.hasIssues ? `${analysis.issues.length} issue${analysis.issues.length !== 1 ? 's' : ''}` : 'clean'}
              </span>
            )}
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>

            {/* Empty state */}
            {!isAnalyzing && !analysis && (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#484f58', gap: 10, textAlign: 'center' }}>
                <Code size={40} />
                <p style={{ fontSize: 14, fontWeight: 500, color: '#6e7681' }}>Ready to analyze</p>
                <p style={{ fontSize: 12, maxWidth: 220, lineHeight: 1.6 }}>Paste code or load an example, then click Analyze</p>
              </div>
            )}

            {/* Loading state */}
            {isAnalyzing && (
              <>
                <div style={{ height: 3, backgroundColor: '#21262d', borderRadius: 2, overflow: 'hidden' }}>
                  <div style={{ height: '100%', backgroundColor: '#1f6feb', borderRadius: 2, animation: 'scanBar 0.6s ease-out forwards' }} />
                </div>
                {[1, 2, 3].map(i => (
                  <div key={i} style={{ height: 64, backgroundColor: '#161b22', borderRadius: 8, border: '1px solid #30363d', animation: 'pulse 1.5s ease-in-out infinite', animationDelay: `${i * 0.15}s` }} />
                ))}
              </>
            )}

            {/* Results */}
            {!isAnalyzing && analysis && (
              <>
                {/* Summary banner */}
                <div style={{ padding: '10px 14px', borderRadius: 8, backgroundColor: analysis.hasIssues ? '#2d1f0066' : '#0d2d0d66', border: `1px solid ${analysis.hasIssues ? '#d2992244' : '#3fb95044'}`, display: 'flex', alignItems: 'center', gap: 8 }}>
                  {analysis.hasIssues
                    ? <AlertTriangle size={16} color="#e3b341" />
                    : <CheckCircle size={16} color="#3fb950" />}
                  <span style={{ fontWeight: 600, fontSize: 13, color: analysis.hasIssues ? '#e3b341' : '#3fb950' }}>
                    {analysis.hasIssues
                      ? `${analysis.issues.length} issue${analysis.issues.length !== 1 ? 's' : ''} detected`
                      : 'No issues found — looks good!'}
                  </span>
                </div>

                {/* Issue cards */}
                {analysis.issues?.map((issue, idx) => {
                  const s = SEVERITY_STYLES[issue.severity] || SEVERITY_STYLES.low;
                  return (
                    <div key={idx} style={{ borderRadius: 8, border: '1px solid #30363d', borderLeft: `3px solid ${s.border}`, backgroundColor: '#161b22', overflow: 'hidden' }}>
                      <button
                        onClick={() => setOpenIssues(p => ({ ...p, [idx]: !p[idx] }))}
                        style={{ width: '100%', padding: '10px 14px', display: 'flex', alignItems: 'flex-start', gap: 10, backgroundColor: 'transparent', border: 'none', cursor: 'pointer', textAlign: 'left', color: '#e6edf3' }}
                      >
                        <span style={{ fontSize: 14, flexShrink: 0, marginTop: 1 }}>{TYPE_ICONS[issue.type] || '⚠️'}</span>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4, flexWrap: 'wrap' }}>
                            <span style={{ fontSize: 10, fontWeight: 700, padding: '1px 5px', borderRadius: 3, backgroundColor: s.bg, color: s.badge, border: `1px solid ${s.border}44`, textTransform: 'uppercase', letterSpacing: '0.6px' }}>{issue.severity}</span>
                            <span style={{ fontSize: 11, color: '#8b949e', fontFamily: '"JetBrains Mono", monospace' }}>
                              {issue.type}{issue.line ? ` · line ${issue.line}` : ''}
                            </span>
                          </div>
                          <p style={{ fontSize: 12, color: '#c9d1d9', lineHeight: 1.55, margin: 0 }}>{issue.description}</p>
                        </div>
                        {openIssues[idx]
                          ? <ChevronUp size={13} color="#8b949e" style={{ flexShrink: 0, marginTop: 2 }} />
                          : <ChevronDown size={13} color="#8b949e" style={{ flexShrink: 0, marginTop: 2 }} />}
                      </button>
                      {openIssues[idx] && (
                        <div style={{ padding: '8px 14px 12px 38px', borderTop: '1px solid #30363d' }}>
                          <p style={{ fontSize: 11, color: '#8b949e', marginBottom: 6 }}>Suggested fix:</p>
                          <code style={{ display: 'block', fontSize: 11, padding: '8px 10px', borderRadius: 6, backgroundColor: '#0d1117', color: '#79c0ff', fontFamily: '"JetBrains Mono", monospace', whiteSpace: 'pre-wrap', border: '1px solid #30363d', lineHeight: 1.6 }}>{issue.suggestion}</code>
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Fixed code */}
                {analysis.hasIssues && analysis.fixedCode && (
                  <div style={{ borderRadius: 8, border: '1px solid #238636', backgroundColor: '#161b22', overflow: 'hidden' }}>
                    <div style={{ padding: '8px 14px', borderBottom: '1px solid #238636', display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#0d2d0d' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                        <CheckCircle size={13} color="#3fb950" />
                        <span style={{ fontSize: 12, fontWeight: 600, color: '#3fb950' }}>Fixed Code</span>
                      </div>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button onClick={() => copyText(analysis.fixedCode)} style={{ fontSize: 11, padding: '3px 9px', borderRadius: 5, cursor: 'pointer', border: '1px solid #30363d', backgroundColor: '#21262d', color: '#8b949e', display: 'flex', alignItems: 'center', gap: 3 }}>
                          <Copy size={10} /> Copy
                        </button>
                        <button onClick={applyFix} style={{ fontSize: 11, padding: '3px 9px', borderRadius: 5, cursor: 'pointer', border: 'none', backgroundColor: '#238636', color: '#fff', fontWeight: 600 }}>
                          Apply Fix
                        </button>
                      </div>
                    </div>
                    <Editor
                      height="200px"
                      language={language}
                      value={analysis.fixedCode}
                      theme="vs-dark"
                      options={{ readOnly: true, minimap: { enabled: false }, fontSize: 13, fontFamily: '"JetBrains Mono", monospace', scrollBeyondLastLine: false, padding: { top: 8 } }}
                    />
                  </div>
                )}

                {/* Explanation */}
                {analysis.explanation && (
                  <div style={{ padding: '10px 12px', borderRadius: 8, backgroundColor: '#161b22', border: '1px solid #30363d', fontSize: 12, color: '#8b949e', lineHeight: 1.65 }}>
                    <span style={{ fontWeight: 600, color: '#58a6ff' }}>Analysis: </span>{analysis.explanation}
                  </div>
                )}

                {/* Improvements */}
                {analysis.improvements?.length > 0 && (
                  <div style={{ padding: '10px 12px', borderRadius: 8, backgroundColor: '#161b22', border: '1px solid #30363d' }}>
                    <p style={{ fontSize: 11, fontWeight: 600, color: '#8b949e', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Suggestions</p>
                    {analysis.improvements.map((imp, i) => (
                      <p key={i} style={{ fontSize: 12, color: '#c9d1d9', padding: '4px 0', borderBottom: i < analysis.improvements.length - 1 ? '1px solid #21262d' : 'none', lineHeight: 1.55 }}>· {imp}</p>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
