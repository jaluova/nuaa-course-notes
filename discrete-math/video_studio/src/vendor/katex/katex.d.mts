interface KatexOptions {
  displayMode?: boolean;
  throwOnError?: boolean;
  strict?: boolean | string;
  output?: 'html' | 'mathml' | 'htmlAndMathml';
}
declare const katex: {
  renderToString(tex: string, options?: KatexOptions): string;
};
export default katex;
