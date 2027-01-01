import { JSX } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import Spinner from '../components/Spinner'
import Wordmark from '../components/Wordmark'
import TitleText from '../components/TitleText'
import ReturnHome from '../components/ReturnHome'

export const Route = createFileRoute('/reported')({
  component: ReportedPage,
})

export function ReportedPage(): JSX.Element {
  return (
    <div className="flex flex-col items-center space-y-5 py-10 max-w-md mx-auto">
      <Spinner direction="down" />
      <Wordmark />

      <TitleText>该传输已被终止。</TitleText>
      <div className="px-8 py-6 bg-stone-100 dark:bg-stone-800 rounded-lg border border-stone-200 dark:border-stone-700">
        <h3 className="text-lg font-medium text-stone-800 dark:text-stone-200 mb-4">
          管理说明
        </h3>
        <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed mb-6">
          因涉嫌违反使用条款，此次传输已被暂停。我们正在核查相关情况，以维护服务的安全与合规。
        </p>
        <div className="text-sm text-stone-500 dark:text-stone-400 italic">
          - fileTransfer 团队
        </div>
      </div>

      <ReturnHome />
    </div>
  )
}
