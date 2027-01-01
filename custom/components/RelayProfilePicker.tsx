// >>> fileTransfer:begin — radio + droplist + textfield relay/STUN selection
import React, { JSX, useEffect, useState } from 'react'
import {
  loadRelayProfiles,
  RelayProfile,
  sanitizeStunUrls,
} from '../relay-profiles'

type PickerMode = 'builtin' | 'custom'

function makeCustomProfile(text: string): RelayProfile | null {
  const urls = sanitizeStunUrls(text.split(/[,\s]+/))
  if (!urls.length) return null
  return {
    id: 'custom-inline',
    name: '自定义 STUN 服务',
    description: urls.join(', '),
    stunUrls: urls,
    builtin: false,
  }
}

export default function RelayProfilePicker({
  value,
  onChange,
}: {
  value: RelayProfile | null
  onChange: (profile: RelayProfile) => void
}): JSX.Element {
  const [profiles, setProfiles] = useState<RelayProfile[]>([])
  const [mode, setMode] = useState<PickerMode>('builtin')
  const [builtinId, setBuiltinId] = useState('')
  const [customText, setCustomText] = useState('')
  const [hint, setHint] = useState('')

  useEffect(() => {
    let alive = true
    loadRelayProfiles().then(({ profiles: list, defaultProfile }) => {
      if (!alive) return
      setProfiles(list)
      setBuiltinId(defaultProfile.id)
      if (!value) onChange(defaultProfile)
    })
    return () => { alive = false }
  }, [value, onChange])

  const builtins = profiles.filter((p) => p.builtin)
  const selectedBuiltin =
    builtins.find((p) => p.id === builtinId) || builtins[0] || null

  const selectBuiltin = (id: string): void => {
    setBuiltinId(id)
    const p = builtins.find((item) => item.id === id)
    if (p) onChange(p)
  }

  const switchMode = (next: PickerMode): void => {
    setMode(next)
    if (next === 'builtin') {
      setHint('')
      if (selectedBuiltin) onChange(selectedBuiltin)
      return
    }
    const p = makeCustomProfile(customText)
    if (p) {
      setHint('')
      onChange(p)
    } else {
      setHint('请输入 STUN 地址，例如 stun:your-server.com:3478')
    }
  }

  const updateCustom = (text: string): void => {
    setCustomText(text)
    const hasTurn = /^turns?:/i.test(text.trim())
    const p = makeCustomProfile(text)
    if (p) {
      setHint(hasTurn
        ? '仅采纳其中的 stun: 地址；为保护隐私与流量，TURN 中继不会承载文件数据。'
        : '已应用自定义 STUN 地址。')
      onChange(p)
    } else {
      setHint(text.trim()
        ? '请输入有效的 stun: 地址，例如 stun:your-server.com:3478'
        : '请输入 STUN 地址，例如 stun:your-server.com:3478')
    }
  }

  return (
    <div className="w-full rounded-lg border border-stone-200 dark:border-stone-700 p-4 space-y-3 text-left">
      <div>
        <h3 className="text-sm font-semibold text-stone-800 dark:text-stone-100">
          中继 / 信令服务选择
        </h3>
        <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
          默认使用本服务器自建的中继与信令服务。此处仅选择建连辅助（STUN / 信令）；
          文件数据始终在双方浏览器之间端到端直连，不会经过中继服务器转发。
        </p>
      </div>

      <div className="flex items-center gap-5 text-xs text-stone-800 dark:text-stone-100">
        <label className="flex items-center gap-1.5 cursor-pointer">
          <input
            type="radio"
            name="ft-relay-mode"
            checked={mode === 'builtin'}
            onChange={() => switchMode('builtin')}
          />
          <span>内置</span>
        </label>
        <label className="flex items-center gap-1.5 cursor-pointer">
          <input
            type="radio"
            name="ft-relay-mode"
            checked={mode === 'custom'}
            onChange={() => switchMode('custom')}
          />
          <span>自定义</span>
        </label>
      </div>

      {mode === 'builtin' ? (
        <div className="space-y-1.5">
          <select
            aria-label="内置中继与信令服务"
            value={selectedBuiltin?.id || ''}
            onChange={(e) => selectBuiltin(e.target.value)}
            className="w-full rounded-md border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 px-2.5 py-1.5 text-xs text-stone-800 dark:text-stone-100"
          >
            {builtins.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          {selectedBuiltin && (
            <p className="text-[11px] text-stone-500 dark:text-stone-400 break-all">
              {selectedBuiltin.description}
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-1.5">
          <input
            type="text"
            value={customText}
            onChange={(e) => updateCustom(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') e.preventDefault() }}
            placeholder="填写 STUN 地址，如 stun:your-server.com:3478"
            className="w-full rounded-md border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 px-2.5 py-1.5 text-xs text-stone-800 dark:text-stone-100"
          />
          <p className="text-[11px] text-stone-500 dark:text-stone-400">
            仅支持 stun: 地址（多个用逗号分隔）；信令仍使用本服务器。
          </p>
        </div>
      )}

      {hint && <p className="text-[11px] text-stone-500 dark:text-stone-400">{hint}</p>}
    </div>
  )
}
// <<< fileTransfer:end
