const GREEK_NAUGHT_MAP: Record<string, string> = {
  omega: 'ω',
  lambda: 'λ',
  mu: 'μ',
  epsilon: 'ε',
  phi: 'Φ',
  theta: 'θ',
  alpha: 'α',
  beta: 'β',
  gamma: 'γ',
  sigma: 'σ',
  rho: 'ρ',
  tau: 'τ',
};

/**
 * Normalizes spoken/typed physics and mathematics shorthand such as:
 * - "I not" / "I naught" / "I_not" -> "I_0"
 * - "omega not" / "mu naught" / "epsilon naught" -> "ω_0" / "μ_0" / "ε_0"
 * - "S infinity" / "S_infinity" -> "S_∞"
 * - "sin square theta" / "cos squared x" -> "sin^2 theta" / "cos^2 x"
 * - "tan inverse x" -> "tan^{-1} x"
 */
export function normalizePhysicsInput(input: string): string {
  if (!input) return input;

  let out = input;

  // Greek symbol + not/naught -> symbol_0
  out = out.replace(
    /\b(omega|lambda|mu|epsilon|phi|theta|alpha|beta|gamma|sigma|rho|tau)[_\s]+(?:naught|not)\b/gi,
    (_m, greek: string) => `${GREEK_NAUGHT_MAP[greek.toLowerCase()] || greek}_0`,
  );

  // Explicit underscore naught/not -> _0
  out = out.replace(/\b([A-Za-zα-ωΑ-Ω]{1,3})_(?:naught|not)\b/gi, '$1_0');

  // Single letter + naught -> letter_0
  out = out.replace(/\b([A-Za-zα-ωΑ-Ω])\s+naught\b/gi, '$1_0');

  // Single physics/math symbol + "not" in mathematical/problem context -> letter_0
  out = out.replace(
    /\b([IVBERQPKTNXYLCAuvxytqfmrnωλμεΦ])\s+not(?=(?:\s*(?:[=+*/^,.;:?!)>\]]|$|-(?![A-Za-z]))|\s+(?:is|are|was|equals|and|or|at|in|by|per|over|for|of|with|when|if|from)\b))/g,
    '$1_0',
  );

  // Infinite series shorthand: "S infinity" / "S_infinity" -> "S_∞"
  out = out.replace(/\b([ST])(?:_|\s+)infinity\b/g, '$1_∞');

  // Spoken trig/log powers and inverse functions
  out = out.replace(
    /\b(sine|sin|cosine|cos|tangent|tan|cot|sec|cosec|csc)\s+(?:squared|square)\b/gi,
    (_m, fn: string) => {
      const normalized =
        fn.toLowerCase() === 'sine'
          ? 'sin'
          : fn.toLowerCase() === 'cosine'
            ? 'cos'
            : fn.toLowerCase() === 'tangent'
              ? 'tan'
              : fn.toLowerCase() === 'cosec'
                ? 'csc'
                : fn.toLowerCase();
      return `${normalized}^2`;
    },
  );

  out = out.replace(
    /\b(sine|sin|cosine|cos|tangent|tan|cot|sec|cosec|csc)\s+(?:cubed|cube)\b/gi,
    (_m, fn: string) => {
      const normalized =
        fn.toLowerCase() === 'sine'
          ? 'sin'
          : fn.toLowerCase() === 'cosine'
            ? 'cos'
            : fn.toLowerCase() === 'tangent'
              ? 'tan'
              : fn.toLowerCase() === 'cosec'
                ? 'csc'
                : fn.toLowerCase();
      return `${normalized}^3`;
    },
  );

  out = out.replace(
    /\b(sine|sin|cosine|cos|tangent|tan|cot|sec|cosec|csc)\s+inverse\b/gi,
    (_m, fn: string) => {
      const normalized =
        fn.toLowerCase() === 'sine'
          ? 'sin'
          : fn.toLowerCase() === 'cosine'
            ? 'cos'
            : fn.toLowerCase() === 'tangent'
              ? 'tan'
              : fn.toLowerCase() === 'cosec'
                ? 'csc'
                : fn.toLowerCase();
      return `${normalized}^{-1}`;
    },
  );

  return out;
}
