import React, { JSX } from 'react'

// >>> fileTransfer:begin — replaced upstream donation footer; keep upstream attribution
export function Footer(): JSX.Element {
  return (
    <>
      <div className="h-[64px]" />
      <footer className="fixed bottom-0 left-0 right-0 text-center py-2.5 pb-3 text-xs border-t border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900">
        <p className="text-stone-500 dark:text-stone-400">
          fileTransfer · Direct peer-to-peer transfer, files never stored on the
          server · Based on{' '}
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
