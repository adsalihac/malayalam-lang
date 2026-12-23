import type { AST, Token } from '@malayalamlang/core';
import type { Compiled } from '@/lib/program';
import { cn } from '@/lib/utils';

const TOKEN_LIMIT = 150;

/** How the compiler reads a program before writing it out as JavaScript. */
export function Journey({ compiled }: Readonly<{ compiled: Compiled }>) {
  if (!compiled.success || !compiled.ast || !compiled.tokens) {
    return <p className="p-5 text-soft">Fix the mistake in your code to see how it is read.</p>;
  }
  const tokens = compiled.tokens.filter((t) => t.type !== 'EOF');

  return (
    <div className="space-y-7 p-4 sm:p-5">
      <Stage title="Split into words" note="The code is cut into its smallest pieces.">
        <ul className="flex flex-wrap gap-1.5">
          {tokens.slice(0, TOKEN_LIMIT).map((token) => (
            <li
              key={token.start}
              title={token.keyword ?? token.type.toLowerCase()}
              className={cn('rounded border bg-sunken px-2 py-0.5 font-mono text-[15px]', tokenColor(token))}
            >
              {token.type === 'STRING' ? `"${token.value}"` : token.value}
            </li>
          ))}
          {tokens.length > TOKEN_LIMIT && <li className="px-2 text-soft">and {tokens.length - TOKEN_LIMIT} more</li>}
        </ul>
      </Stage>

      <Stage title="Sort into a tree" note="The pieces are grouped by what belongs to what.">
        <Tree nodes={compiled.ast.body} />
      </Stage>
    </div>
  );
}

function tokenColor(token: Token) {
  if (token.keyword) return 'tok-keyword';
  return token.type === 'STRING' ? 'tok-string' : undefined;
}

function Stage({ title, note, children }: Readonly<{ title: string; note: string; children: React.ReactNode }>) {
  return (
    <section>
      <h3 className="text-lg font-bold">{title}</h3>
      <p className="mb-3 text-soft">{note}</p>
      {children}
    </section>
  );
}

function Tree({ nodes }: Readonly<{ nodes: AST.Statement[] }>) {
  return (
    <ul className="space-y-1.5">
      {nodes.map((node, index) => {
        const { label, detail, children, otherwise } = describe(node);
        return (
          <li key={index}>
            <span className="font-semibold">{label}</span>
            {detail && <code className="ml-2 font-mono text-[15px] text-soft">{detail}</code>}
            {children.length > 0 && (
              <div className="ml-1.5 mt-1.5 border-l-2 pl-4">
                <Tree nodes={children} />
              </div>
            )}
            {otherwise && (
              <div className="mt-1.5">
                <span className="font-semibold">Otherwise</span>
                <div className="ml-1.5 mt-1.5 border-l-2 pl-4">
                  <Tree nodes={otherwise} />
                </div>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function describe(node: AST.Statement): {
  label: string;
  detail?: string;
  children: AST.Statement[];
  otherwise?: AST.Statement[];
} {
  switch (node.type) {
    case 'VariableDeclaration':
      return { label: 'Set a name', detail: node.id, children: [] };
    case 'FunctionDeclaration':
      return { label: 'Function', detail: `${node.id}(${node.params.join(', ')})`, children: node.body.body };
    case 'IfStatement':
      return {
        label: 'Check a condition',
        children: node.consequent.body,
        otherwise: node.alternate?.body,
      };
    case 'WhileStatement':
      return { label: 'Repeat while true', children: node.body.body };
    case 'ForStatement':
      return { label: 'Repeat, counting', children: node.body.body };
    case 'ReturnStatement':
      return { label: 'Give back an answer', children: [] };
    case 'BreakStatement':
      return { label: 'Leave the loop', children: [] };
    case 'ContinueStatement':
      return { label: 'Next turn of the loop', children: [] };
    case 'BlockStatement':
      return { label: 'Group', children: node.body };
    case 'ExpressionStatement': {
      const { expression } = node;
      if (expression.type === 'CallExpression' && expression.callee.type === 'Identifier') {
        const { name } = expression.callee;
        return name === 'console.log'
          ? { label: 'Show a value', children: [] }
          : { label: 'Call a function', detail: name, children: [] };
      }
      return { label: 'Work out a value', children: [] };
    }
  }
}
