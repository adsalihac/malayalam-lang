import { Lexer, type Token } from '@malayalamlang/core';

/** Source text with colours, without loading the full editor. */
export function HighlightedCode({ code }: Readonly<{ code: string }>) {
  let tokens: Token[];
  try {
    tokens = new Lexer(code).tokenize();
  } catch {
    return <>{code}</>;
  }

  const parts: React.ReactNode[] = [];
  let position = 0;
  tokens.forEach((token) => {
    // Only spaces and comments sit between tokens.
    if (token.start > position) {
      parts.push(
        <span key={`gap-${position}`} className="tok-comment">
          {code.slice(position, token.start)}
        </span>
      );
    }
    const kind = token.keyword ? 'tok-keyword' : token.type === 'STRING' ? 'tok-string' : undefined;
    parts.push(
      <span key={token.start} className={kind}>
        {code.slice(token.start, token.end)}
      </span>
    );
    position = token.end;
  });
  return <>{parts}</>;
}
