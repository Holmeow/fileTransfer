import React, { JSX } from 'react'

// >>> fileTransfer:begin — replaced upstream donation footer; keep upstream attribution
export function Footer(): JSX.Element {
  return (
    <>
      <div className="h-[64px]" />
      <footer className="fixed bottom-0 left-0 right-0 text-center py-2.5 pb-3 text-xs border-t border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900">
        <p className="text-stone-500 dark:text-stone-400">
          fileTransfer · 浏览器端到端直连传输，文件绝不经过服务器存储或转发 · 基于{' '}
          <a
            className="underline hover:text-stone-800 dark:hover:text-stone-200"
            href="https://github.com/kern/filepizza"
            target="_blank"
            rel="noopener noreferrer"
          >
            FilePizza
          </a>{' '}
          (BSD-3-Clause)
        </p>
      </footer>
    </>
  )
}
// <<< fileTransfer:end

export default Footer
