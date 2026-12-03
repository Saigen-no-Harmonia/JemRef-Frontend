import ReactMarkdown, { type Components, type ExtraProps } from 'react-markdown'
import remarkBreaks from 'remark-breaks'
import remarkGfm from 'remark-gfm'

// react-markdown が渡す mdast の node を DOM 属性として出力しないために取り除く
function withoutNode<Props extends ExtraProps>(props: Props): Omit<Props, 'node'> {
  const rest = { ...props }
  delete rest.node
  return rest
}

// 見出しは em 指定にして、本文が text-base のページでも text-sm のダイアログでも釣り合うようにする
const components: Components = {
  h1: (props) => <h1 {...withoutNode(props)} className="mt-8 mb-4 text-[1.5em] font-bold text-slate-900 first:mt-0" />,
  h2: (props) => <h2 {...withoutNode(props)} className="mt-8 mb-3 text-[1.25em] font-semibold text-slate-900 first:mt-0" />,
  h3: (props) => <h3 {...withoutNode(props)} className="mt-6 mb-2 text-[1.1em] font-semibold text-slate-900 first:mt-0" />,
  h4: (props) => <h4 {...withoutNode(props)} className="mt-4 mb-2 font-semibold text-slate-900 first:mt-0" />,
  p: (props) => <p {...withoutNode(props)} className="my-3 first:mt-0 last:mb-0" />,
  ul: (props) => <ul {...withoutNode(props)} className="my-3 list-disc space-y-1 pl-6" />,
  ol: (props) => <ol {...withoutNode(props)} className="my-3 list-decimal space-y-1 pl-6" />,
  a: (props) => {
    const isExternal = props.href?.startsWith('http')
    return (
      <a
        {...withoutNode(props)}
        {...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        className="text-primary-600 underline underline-offset-2 hover:text-primary-700"
      />
    )
  },
  strong: (props) => <strong {...withoutNode(props)} className="font-semibold text-slate-900" />,
  blockquote: (props) => <blockquote {...withoutNode(props)} className="my-3 border-l-4 border-slate-200 pl-4 text-slate-600" />,
  hr: (props) => <hr {...withoutNode(props)} className="my-6 border-slate-200" />,
  table: (props) => (
    <div className="my-4 overflow-x-auto">
      <table {...withoutNode(props)} className="w-full border-collapse text-left" />
    </div>
  ),
  th: (props) => <th {...withoutNode(props)} className="border border-slate-200 bg-slate-50 px-3 py-2 font-semibold text-slate-900" />,
  td: (props) => <td {...withoutNode(props)} className="border border-slate-200 px-3 py-2" />,
  code: (props) => <code {...withoutNode(props)} className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[0.9em]" />,
}

type Props = {
  children: string
}

export function Markdown({ children }: Props) {
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm, remarkBreaks]} components={components}>
      {children}
    </ReactMarkdown>
  )
}
