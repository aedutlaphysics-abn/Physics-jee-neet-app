import { Fragment } from 'react';
import type { ReactNode } from 'react';

interface OverSymbolProps {
  symbol: string;
  kind: 'bar' | 'vec' | 'hat';
}

const CAP_OR_ASCENDER_RE = /^[A-Z0-9bdfhkltΔΘΛΞΠΣΦΨΩ]/;

function OverSymbol({ symbol, kind }: OverSymbolProps) {
  const isTall = CAP_OR_ASCENDER_RE.test(symbol);
  const bottomOffset = isTall ? '-0.22em' : '-0.38em';

  return (
    <span className="inline-flex flex-col items-center align-baseline leading-none mx-[0.04em]">
      <svg
        viewBox="0 0 14 5"
        aria-hidden="true"
        className="w-[0.95em] h-[0.34em] overflow-visible shrink-0 pointer-events-none"
        style={{ marginBottom: bottomOffset }}
      >
        {kind === 'bar' && (
          <line
            x1="0.8"
            y1="3.4"
            x2="13.2"
            y2="3.4"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
        )}
        {kind === 'vec' && (
          <>
            <line
              x1="0.8"
              y1="3.1"
              x2="11.2"
              y2="3.1"
              stroke="currentColor"
              strokeWidth="1.55"
              strokeLinecap="round"
            />
            <polyline
              points="8.8,1.3 12.6,3.1 8.8,4.9"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.45"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        )}
        {kind === 'hat' && (
          <polyline
            points="2.5,4.2 7,1.2 11.5,4.2"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
      </svg>
      <span className="leading-[1.05]">{symbol}</span>
    </span>
  );
}

const LATEX_SYMBOLS: Record<string, string> = {
  // Lowercase Greek
  alpha: 'α',
  beta: 'β',
  gamma: 'γ',
  delta: 'δ',
  epsilon: 'ε',
  varepsilon: 'ε',
  zeta: 'ζ',
  eta: 'η',
  theta: 'θ',
  vartheta: 'θ',
  iota: 'ι',
  kappa: 'κ',
  lambda: 'λ',
  mu: 'μ',
  nu: 'ν',
  xi: 'ξ',
  pi: 'π',
  varpi: 'π',
  rho: 'ρ',
  varrho: 'ρ',
  sigma: 'σ',
  varsigma: 'ς',
  tau: 'τ',
  upsilon: 'υ',
  phi: 'φ',
  varphi: 'φ',
  chi: 'χ',
  psi: 'ψ',
  omega: 'ω',

  // Uppercase Greek
  Gamma: 'Γ',
  Delta: 'Δ',
  Theta: 'Θ',
  Lambda: 'Λ',
  Xi: 'Ξ',
  Pi: 'Π',
  Sigma: 'Σ',
  Upsilon: 'Υ',
  Phi: 'Φ',
  Psi: 'Ψ',
  Omega: 'Ω',

  // Trig, Log, Calculus Names
  sin: 'sin',
  cos: 'cos',
  tan: 'tan',
  cot: 'cot',
  sec: 'sec',
  csc: 'csc',
  cosec: 'cosec',
  arcsin: 'arcsin',
  arccos: 'arccos',
  arctan: 'arctan',
  sinh: 'sinh',
  cosh: 'cosh',
  tanh: 'tanh',
  log: 'log',
  ln: 'ln',
  exp: 'exp',
  lim: 'lim',
  max: 'max',
  min: 'min',
  det: 'det',
  deg: 'deg',
  gcd: 'gcd',
  lcm: 'lcm',
  mod: 'mod',

  // Geometry, Sets, Algebra & Operators
  circ: '°',
  degree: '°',
  triangle: '△',
  angle: '∠',
  measuredangle: '∡',
  perp: '⊥',
  parallel: '∥',
  cong: '≅',
  sim: '∼',
  simeq: '≃',
  infty: '∞',
  sum: '∑',
  prod: '∏',
  int: '∫',
  iint: '∬',
  oint: '∮',
  partial: '∂',
  nabla: '∇',
  pm: '±',
  mp: '∓',
  times: '×',
  cdot: '·',
  div: '÷',
  ast: '∗',
  star: '⋆',
  leq: '≤',
  le: '≤',
  geq: '≥',
  ge: '≥',
  neq: '≠',
  ne: '≠',
  approx: '≈',
  equiv: '≡',
  propto: '∝',
  rightarrow: '→',
  to: '→',
  leftarrow: '←',
  leftrightarrow: '↔',
  Rightarrow: '⇒',
  implies: '⇒',
  Leftarrow: '⇐',
  Leftrightarrow: '⇔',
  iff: '⇔',
  mapsto: '↦',
  therefore: '∴',
  because: '∵',
  in: '∈',
  notin: '∉',
  ni: '∋',
  subset: '⊂',
  subseteq: '⊆',
  supset: '⊃',
  supseteq: '⊇',
  cup: '∪',
  cap: '∩',
  emptyset: '∅',
  varnothing: '∅',
  forall: '∀',
  exists: '∃',
  neg: '¬',
  land: '∧',
  lor: '∨',
  dots: '…',
  cdots: '⋯',
  ldots: '…',
  prime: '′',
  ell: 'ℓ',
  hbar: 'ℏ',
  Re: 'Re',
  Im: 'Im',
  quad: '  ',
  qquad: '    ',
  left: '',
  right: '',
};

function preprocessMathText(input: string): string {
  let out = input;
  // Strip LaTeX math block/inline delimiters without harming plain currency like "$5 and $10"
  out = out.replace(/\$\$([^$]+)\$\$/g, '$1');
  out = out.replace(/\\\[([\s\S]*?)\\\]/g, '$1');
  out = out.replace(/\\\(([\s\S]*?)\\\)/g, '$1');
  out = out.replace(/(?<!\\)\$([^$\n]*?(?:[\\^_{}=+\-*/()<>]|[A-Za-z][^$\n]*|\d+))(?<!\s)\$/g, '$1');
  return out;
}

function readBalancedGroup(src: string, startIdx: number): { content: string; nextIdx: number } {
  let i = startIdx;
  while (i < src.length && src[i] === ' ') i++;
  if (i >= src.length) return { content: '', nextIdx: i };

  if (src[i] === '{') {
    let depth = 0;
    const contentStart = i + 1;
    for (let j = i; j < src.length; j++) {
      if (src[j] === '\\' && j + 1 < src.length) {
        j++;
        continue;
      }
      if (src[j] === '{') depth++;
      else if (src[j] === '}') {
        depth--;
        if (depth === 0) {
          return { content: src.slice(contentStart, j), nextIdx: j + 1 };
        }
      }
    }
    return { content: src.slice(contentStart), nextIdx: src.length };
  }

  // Fallback: single LaTeX command like \theta or single character like 2
  if (src[i] === '\\') {
    const cmdMatch = /^\\[A-Za-z]+/.exec(src.slice(i));
    if (cmdMatch) {
      return { content: cmdMatch[0], nextIdx: i + cmdMatch[0].length };
    }
  }

  return { content: src[i], nextIdx: i + 1 };
}

function readOptionalBracket(src: string, startIdx: number): { content: string | null; nextIdx: number } {
  let i = startIdx;
  while (i < src.length && src[i] === ' ') i++;
  if (i >= src.length || src[i] !== '[') return { content: null, nextIdx: startIdx };

  let depth = 0;
  for (let j = i; j < src.length; j++) {
    if (src[j] === '[') depth++;
    else if (src[j] === ']') {
      depth--;
      if (depth === 0) {
        return { content: src.slice(i + 1, j), nextIdx: j + 1 };
      }
    }
  }
  return { content: null, nextIdx: startIdx };
}

function readScriptContent(src: string, startIdx: number): { content: string; nextIdx: number } | null {
  if (startIdx >= src.length) return null;
  if (src[startIdx] === '{') {
    return readBalancedGroup(src, startIdx);
  }
  if (src[startIdx] === '\\') {
    const cmdMatch = /^\\[A-Za-z]+/.exec(src.slice(startIdx));
    if (cmdMatch) {
      return { content: cmdMatch[0], nextIdx: startIdx + cmdMatch[0].length };
    }
  }
  const simpleMatch = /^([+-]?[A-Za-z0-9α-ωΑ-Ω∞′°]{1,5})/.exec(src.slice(startIdx));
  if (simpleMatch) {
    return { content: simpleMatch[1], nextIdx: startIdx + simpleMatch[1].length };
  }
  return null;
}

const PLAIN_SEGMENT_SOURCE =
  '([A-Za-zα-ωΑ-Ω])[\\u0304\\u0305](?:_(?:\\{([^}]+)\\}|([A-Za-z0-9α-ωΑ-Ω∞]{1,5})))?|([A-Za-zα-ωΑ-Ω])\\u20D7(?:_(?:\\{([^}]+)\\}|([A-Za-z0-9α-ωΑ-Ω∞]{1,5})))?|\\b([A-Za-zα-ωΑ-Ω])(?:_bar|\\s+bar)\\b|\\b([A-Za-zα-ωΑ-Ω]{1,3})_(?:naught|not)\\b|\\b([A-Za-zα-ωΑ-Ω])\\s+naught\\b|\\b([IVBERQPKTNXYLCAuvxytqfmrnωλμεΦ])\\s+not(?=(?:\\s*(?:[=+*/^,.;:?!)>\\]]|$|-(?![A-Za-z]))|\\s+(?:is|are|was|equals|and|or|at|in|by|per|over|for|of|with|when|if|from)\\b))|([A-Za-zα-ωΑ-Ω∑∏∫]{1,4})_(?:\\{([^}]+)\\}|([A-Za-z0-9α-ωΑ-Ω∞]{1,5}))(?![A-Za-z0-9_])|\\^(?:\\{([^}]+)\\}|([+-]?[A-Za-z0-9α-ωΑ-Ω∞]{1,4}))';

function renderPlainSegment(segment: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const regex = new RegExp(PLAIN_SEGMENT_SOURCE, 'g');
  let lastIndex = 0;
  let idx = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(segment)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(
        <Fragment key={`${keyPrefix}-t-${idx++}`}>
          {segment.slice(lastIndex, match.index)}
        </Fragment>,
      );
    }

    if (match[1]) {
      const sub = match[2] || match[3];
      nodes.push(
        <span key={`${keyPrefix}-cb-${idx++}`} className="inline-flex items-baseline whitespace-nowrap">
          <OverSymbol symbol={match[1]} kind="bar" />
          {sub && (
            <sub className="text-[0.74em] leading-none align-sub ml-[0.04em]">
              {renderMathNodes(sub, `${keyPrefix}-cbs-${idx}`)}
            </sub>
          )}
        </span>,
      );
    } else if (match[4]) {
      const sub = match[5] || match[6];
      nodes.push(
        <span key={`${keyPrefix}-cv-${idx++}`} className="inline-flex items-baseline whitespace-nowrap">
          <OverSymbol symbol={match[4]} kind="vec" />
          {sub && (
            <sub className="text-[0.74em] leading-none align-sub ml-[0.04em]">
              {renderMathNodes(sub, `${keyPrefix}-cvs-${idx}`)}
            </sub>
          )}
        </span>,
      );
    } else if (match[7]) {
      nodes.push(<OverSymbol key={`${keyPrefix}-sb-${idx++}`} symbol={match[7]} kind="bar" />);
    } else if (match[8] || match[9] || match[10]) {
      const base = match[8] || match[9] || match[10];
      nodes.push(
        <span key={`${keyPrefix}-s0-${idx++}`} className="inline-flex items-baseline whitespace-nowrap">
          <span>{base}</span>
          <sub className="text-[0.74em] leading-none align-sub ml-[0.03em]">0</sub>
        </span>,
      );
    } else if (match[11]) {
      const sub = match[12] || match[13];
      nodes.push(
        <span key={`${keyPrefix}-sub-${idx++}`} className="inline-flex items-baseline whitespace-nowrap">
          <span>{match[11]}</span>
          <sub className="text-[0.74em] leading-none align-sub ml-[0.03em]">
            {renderMathNodes(sub, `${keyPrefix}-subi-${idx}`)}
          </sub>
        </span>,
      );
    } else if (match[14] || match[15]) {
      const sup = match[14] || match[15];
      if (sup.trim() === '\\circ' || sup.trim() === '\\degree' || sup.trim() === '°') {
        nodes.push(<Fragment key={`${keyPrefix}-deg-${idx++}`}>°</Fragment>);
      } else {
        nodes.push(
          <sup key={`${keyPrefix}-sup-${idx++}`} className="text-[0.74em] leading-none align-super ml-[0.03em]">
            {renderMathNodes(sup, `${keyPrefix}-supi-${idx}`)}
          </sup>,
        );
      }
    }

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < segment.length) {
    nodes.push(
      <Fragment key={`${keyPrefix}-t-${idx++}`}>{segment.slice(lastIndex)}</Fragment>,
    );
  }

  return nodes;
}

function renderMathNodes(text: string, keyPrefix = 'm'): ReactNode[] {
  if (!text) return [];
  const nodes: ReactNode[] = [];
  let i = 0;
  let plainStart = 0;
  let idx = 0;

  const flushPlain = (endIdx: number) => {
    if (endIdx > plainStart) {
      nodes.push(
        ...renderPlainSegment(text.slice(plainStart, endIdx), `${keyPrefix}-p-${idx++}`),
      );
    }
  };

  while (i < text.length) {
    // Handle ^\circ or ^{\circ} directly as °
    if (text[i] === '^') {
      const sup = readScriptContent(text, i + 1);
      if (sup && (sup.content.trim() === '\\circ' || sup.content.trim() === '\\degree')) {
        flushPlain(i);
        nodes.push(<Fragment key={`${keyPrefix}-deg-${idx++}`}>°</Fragment>);
        i = sup.nextIdx;
        plainStart = i;
        continue;
      }
    }

    // Handle _ followed by a backslash command such as S_\infty
    if (text[i] === '_' && text[i + 1] === '\\') {
      const cmdMatch = /^\\[A-Za-z]+/.exec(text.slice(i + 1));
      if (cmdMatch) {
        flushPlain(i);
        nodes.push(
          <sub key={`${keyPrefix}-lsub-${idx++}`} className="text-[0.74em] leading-none align-sub ml-[0.03em]">
            {renderMathNodes(cmdMatch[0], `${keyPrefix}-lsubi-${idx}`)}
          </sub>,
        );
        i = i + 1 + cmdMatch[0].length;
        plainStart = i;
        continue;
      }
    }

    if (text[i] !== '\\') {
      i++;
      continue;
    }

    // Backslash command
    const nextChar = text[i + 1];
    if (!nextChar) {
      i++;
      continue;
    }

    // Escaped punctuation / spacing
    if (nextChar === '{' || nextChar === '}' || nextChar === '%' || nextChar === '&') {
      flushPlain(i);
      nodes.push(<Fragment key={`${keyPrefix}-esc-${idx++}`}>{nextChar}</Fragment>);
      i += 2;
      plainStart = i;
      continue;
    }
    if (nextChar === ',' || nextChar === ';' || nextChar === ':' || nextChar === ' ') {
      flushPlain(i);
      nodes.push(<Fragment key={`${keyPrefix}-sp-${idx++}`}> </Fragment>);
      i += 2;
      plainStart = i;
      continue;
    }
    if (nextChar === '!') {
      flushPlain(i);
      i += 2;
      plainStart = i;
      continue;
    }
    if (nextChar === '\\') {
      flushPlain(i);
      nodes.push(<Fragment key={`${keyPrefix}-nl-${idx++}`}> </Fragment>);
      i += 2;
      plainStart = i;
      continue;
    }

    const cmdMatch = /^\\([A-Za-z]+)/.exec(text.slice(i));
    if (!cmdMatch) {
      i++;
      continue;
    }

    const cmd = cmdMatch[1];
    const afterCmd = i + cmdMatch[0].length;

    // \frac, \dfrac, \tfrac
    if (cmd === 'frac' || cmd === 'dfrac' || cmd === 'tfrac') {
      flushPlain(i);
      const num = readBalancedGroup(text, afterCmd);
      const den = readBalancedGroup(text, num.nextIdx);
      nodes.push(
        <span
          key={`${keyPrefix}-frac-${idx++}`}
          className="inline-flex flex-col items-center align-middle mx-[0.16em] text-[0.86em] leading-[1.12]"
        >
          <span className="border-b border-current px-[0.2em] pb-[0.06em]">
            {renderMathNodes(num.content, `${keyPrefix}-fn-${idx}`)}
          </span>
          <span className="pt-[0.06em] px-[0.2em]">
            {renderMathNodes(den.content, `${keyPrefix}-fd-${idx}`)}
          </span>
        </span>,
      );
      i = den.nextIdx;
      plainStart = i;
      continue;
    }

    // \binom{n}{k}
    if (cmd === 'binom' || cmd === 'dbinom' || cmd === 'tbinom') {
      flushPlain(i);
      const top = readBalancedGroup(text, afterCmd);
      const bot = readBalancedGroup(text, top.nextIdx);
      nodes.push(
        <span
          key={`${keyPrefix}-bin-${idx++}`}
          className="inline-flex items-center align-middle mx-[0.12em]"
        >
          <span aria-hidden="true">(</span>
          <span className="inline-flex flex-col items-center text-[0.78em] leading-[1.08] px-[0.12em]">
            <span>{renderMathNodes(top.content, `${keyPrefix}-bt-${idx}`)}</span>
            <span>{renderMathNodes(bot.content, `${keyPrefix}-bb-${idx}`)}</span>
          </span>
          <span aria-hidden="true">)</span>
        </span>,
      );
      i = bot.nextIdx;
      plainStart = i;
      continue;
    }

    // \sqrt[n]{expr} or \sqrt{expr}
    if (cmd === 'sqrt') {
      flushPlain(i);
      const opt = readOptionalBracket(text, afterCmd);
      const rad = readBalancedGroup(text, opt.nextIdx);
      nodes.push(
        <span
          key={`${keyPrefix}-sqrt-${idx++}`}
          className="inline-flex items-baseline align-baseline mx-[0.06em]"
        >
          {opt.content && (
            <sup className="text-[0.66em] leading-none mr-[0.04em]">
              {renderMathNodes(opt.content, `${keyPrefix}-srn-${idx}`)}
            </sup>
          )}
          <span aria-hidden="true" className="mr-[0.02em]">
            √
          </span>
          <span className="border-t border-current px-[0.12em] leading-[1.15]">
            {renderMathNodes(rad.content, `${keyPrefix}-srr-${idx}`)}
          </span>
        </span>,
      );
      i = rad.nextIdx;
      plainStart = i;
      continue;
    }

    // \bar, \overline, \vec, \hat, \widehat
    if (cmd === 'bar' || cmd === 'overline' || cmd === 'vec' || cmd === 'hat' || cmd === 'widehat') {
      flushPlain(i);
      const grp = readBalancedGroup(text, afterCmd);
      const kind: 'bar' | 'vec' | 'hat' =
        cmd === 'vec' ? 'vec' : cmd === 'hat' || cmd === 'widehat' ? 'hat' : 'bar';
      let cursor = grp.nextIdx;
      let subContent: string | null = null;
      if (text[cursor] === '_') {
        const sub = readScriptContent(text, cursor + 1);
        if (sub) {
          subContent = sub.content;
          cursor = sub.nextIdx;
        }
      }
      nodes.push(
        <span key={`${keyPrefix}-ov-${idx++}`} className="inline-flex items-baseline whitespace-nowrap">
          <OverSymbol symbol={grp.content} kind={kind} />
          {subContent && (
            <sub className="text-[0.74em] leading-none align-sub ml-[0.04em]">
              {renderMathNodes(subContent, `${keyPrefix}-ovs-${idx}`)}
            </sub>
          )}
        </span>,
      );
      i = cursor;
      plainStart = i;
      continue;
    }

    // \text{...}, \mathrm{...}, \mathbf{...}, \operatorname{...}
    if (cmd === 'text' || cmd === 'mathrm' || cmd === 'mathbf' || cmd === 'operatorname' || cmd === 'mathit') {
      flushPlain(i);
      const grp = readBalancedGroup(text, afterCmd);
      if (cmd === 'text') {
        nodes.push(<Fragment key={`${keyPrefix}-txt-${idx++}`}>{grp.content}</Fragment>);
      } else {
        nodes.push(
          <Fragment key={`${keyPrefix}-rm-${idx++}`}>
            {renderMathNodes(grp.content, `${keyPrefix}-rmi-${idx}`)}
          </Fragment>,
        );
      }
      i = grp.nextIdx;
      plainStart = i;
      continue;
    }

    // Known LaTeX symbol / trig / operator command
    if (Object.prototype.hasOwnProperty.call(LATEX_SYMBOLS, cmd)) {
      flushPlain(i);
      const rendered = LATEX_SYMBOLS[cmd];
      let cursor = afterCmd;
      let subNode: ReactNode = null;
      let supNode: ReactNode = null;

      // Consume optional subscript and/or superscript attached to this command (e.g. \sum_{k=1}^{n}, \sin^2, \omega_0)
      for (let pass = 0; pass < 2; pass++) {
        if (text[cursor] === '_' && !subNode) {
          const sub = readScriptContent(text, cursor + 1);
          if (sub) {
            subNode = (
              <sub className="text-[0.74em] leading-none align-sub ml-[0.03em]">
                {renderMathNodes(sub.content, `${keyPrefix}-csb-${idx}`)}
              </sub>
            );
            cursor = sub.nextIdx;
          }
        } else if (text[cursor] === '^' && !supNode) {
          const sup = readScriptContent(text, cursor + 1);
          if (sup) {
            if (sup.content.trim() === '\\circ' || sup.content.trim() === '\\degree') {
              supNode = '°';
            } else {
              supNode = (
                <sup className="text-[0.74em] leading-none align-super ml-[0.03em]">
                  {renderMathNodes(sup.content, `${keyPrefix}-csp-${idx}`)}
                </sup>
              );
            }
            cursor = sup.nextIdx;
          }
        }
      }

      if (rendered || subNode || supNode) {
        nodes.push(
          <Fragment key={`${keyPrefix}-cmd-${idx++}`}>
            {rendered}
            {subNode}
            {supNode}
          </Fragment>,
        );
      }
      i = cursor;
      plainStart = i;
      continue;
    }

    // Unknown command: skip the command cleanly without leaving a raw backslash
    flushPlain(i);
    i = afterCmd;
    plainStart = i;
  }

  flushPlain(text.length);
  return nodes;
}

export function PhysicsText({ text }: { text: string }) {
  if (!text) return null;
  const cleaned = preprocessMathText(text);
  return <>{renderMathNodes(cleaned)}</>;
}
