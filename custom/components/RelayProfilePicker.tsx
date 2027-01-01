// >>> fileTransfer:begin — selectable relay/STUN service list
import React, { JSX, useEffect, useState } from 'react'
import {
  addCustomProfile,
  loadRelayProfiles,
  removeCustomProfile,
  RelayProfile,
} from '../relay-profiles'

export default function RelayProfilePicker({
  value,
  onChange,
}: {
  value: RelayProfile | null
  onChange: (profile: RelayProfile) => void
}): JSX.Element {
  const [profiles, setProfiles] = useState<RelayProfile[]>([])
  const [customInput, setCustomInput] = useState('')
  const [hint, setHint] = useState('')

  useEffect(() => {
    let alive = true
    loadRelayProfiles().then(({ profiles: list, defaultProfile }) => {
      if (!alive) return
      setProfiles(list)
      if (!value) onChange(defaultProfile)
    })
    return () => { alive = false }
  }, [])

  const refresh = (): void => {
    loadRelayProfiles().then(({ profiles: list }) => setProfiles(list))
  }

  const handleAdd = (): void => {
    const text = customInput.trim()
    if (!text) return
    const hasTurn = /^turns?:/i.test(text)
    const created = addCustomProfile(text)
    if (!created) {
      setHint('请输入 STUN 地址，例如 stun:your-server.com:3478')
      return
    }
    setHint(hasTurn
      ? '已添加其中的 STUN 地址；为保护隐私与流量，TURN 中继不会承载文件数据。'
      : '已添加自定义服务器。')
    setCustomInput('')
    refresh()
    onChange(created)
  }

  const handleRemove = (id: string): void => {
    removeCustomProfile(id)
    const next = profiles.filter((p) => p.id !== id)
    setProfiles(next)
    if (value?.id === id && next.length) onChange(next[0])
  }

  return (
    <div className="w-full rounded-lg border border-stone-200 dark:border-stone-700 p-4 space-y-3 text-left">
      <div>
        <h3 className="text-sm font-semibold text-stone-800 dark:text-stone-100">
          中继 / 信令服务选择
        </h3>
        <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
          默认使用当前服务器的自建中继与信令服务。列表仅用于选择建连辅助（STUN / 信令）；
          文件数据始终在双方浏览器之间端到端直连，不会经过中继服务器转发。
        </p>
      </div>
      <ul className="space-y-1.5 max-h-56 overflow-y-auto">
        {profiles.map((p) => {
          const checked = value?.id === p.id
          return (
            <li key={p.id}>
              <label
                className={`flex items-start gap-2 rounded-md border px-3 py-2 cursor-pointer text-xs ${
                  checked
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/40'
                    : 'border-stone-200 dark:border-stone-700 hover:bg-stone-50 dark:hover:bg-stone-800'
                }`}
              >
                <input
                  type="radio"
                  name="ft-relay-profile"
                  checked={checked}
                  onChange={() => onChange(p)}
                  className="mt-0.5"
                />
                <span className="flex-1 min-w-0 text-stone-800 dark:text-stone-100">
                  <span className="font-medium block">{p.name}</span>
                  <span className="block text-[11px] text-stone-500 dark:text-stone-400 break-all">
                    {p.description}
                  </span>
                </span>
                {!p.builtin && (
                  <button
                    type="button"
                    onClick={(e) => { e.preventDefault(); handleRemove(p.id) }}
                    className="text-[11px] text-red-600 dark:text-red-400 hover:underline"
                  >
                    移除
                  </button>
                )}
              </label>
            </li>
          )
        })}
      </ul>
      <div className="flex gap-2">
        <input
          type="text"
          value={customInput}
          onChange={(e) => setCustomInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') handleAdd() }}
          placeholder="添加自定义 STUN 地址，如 stun:host:3478"
          className="flex-1 min-w-0 rounded-md border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 px-2 py-1.5 text-xs text-stone-800 dark:text-stone-100"
        />
        <button
          type="button"
          onClick={handleAdd}
          className="rounded-md bg-stone-800 dark:bg-stone-200 text-white dark:text-stone-900 px-3 py-1.5 text-xs font-medium"
        >
          添加
        </button>
      </div>
      {hint && <p className="text-[11px] text-stone-500 dark:text-stone-400">{hint}</p>}
    </div>
  )
}
// <<< fileTransfer:end
