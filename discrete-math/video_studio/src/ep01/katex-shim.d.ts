declare module '../vendor/katex/katex.mjs' {
  interface KatexOptions {
    displayMode?: boolean;
    throwOnError?: boolean;
    strict?: boolean | string;
    output?: 'html' | 'mathml' | 'htmlAndMathml';
  }
  const katex: {
    renderToString(tex: string, options?: KatexOptions): string;
  };
  export default katex;
}

declare module '*.css';
