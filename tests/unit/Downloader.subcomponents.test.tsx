/// <reference types="@testing-library/jest-dom" />
import { TestRouter } from '../support/providers'
import React from 'react'
import { render, fireEvent, waitFor } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import {
  ConnectingToUploader,
  DownloadComplete,
  DownloadInProgress,
  ReadyToDownload,
  PasswordEntry,
} from '../../src/components/Downloader'

const files = [{ fileName: 'a.txt', size: 1, type: 'text/plain' }]

describe('Downloader subcomponents', () => {
  it('ConnectingToUploader shows troubleshooting', async () => {
    const { getByText } = render(
      <ConnectingToUploader showTroubleshootingAfter={0} />,
      { wrapper: TestRouter },
    )
    await waitFor(() => {
      expect(getByText('连接遇到问题？')).toBeInTheDocument()
    })
  })

  it('DownloadComplete lists files', () => {
    const { getByText } = render(
      <DownloadComplete filesInfo={files} bytesDownloaded={1} totalSize={1} />,
      { wrapper: TestRouter },
    )
    expect(getByText('已下载 1 个文件。')).toBeInTheDocument()
  })

  it('DownloadInProgress shows stop button', () => {
    const { getByText } = render(
      <DownloadInProgress
        filesInfo={files}
        bytesDownloaded={0}
        totalSize={1}
        onStop={() => {}}
      />,
    )
    expect(getByText('停止下载')).toBeInTheDocument()
  })

  it('ReadyToDownload shows start button', () => {
    const { getByText } = render(
      <ReadyToDownload filesInfo={files} onStart={() => {}} />,
    )
    expect(getByText('开始下载')).toBeInTheDocument()
  })

  it('PasswordEntry submits value', () => {
    let submitted = ''
    const { getByPlaceholderText, getByText } = render(
      <PasswordEntry errorMessage={null} onSubmit={(v) => (submitted = v)} />,
    )
    fireEvent.change(
      getByPlaceholderText(
        '请输入访问密码（可选）...',
      ),
      { target: { value: 'secret' } },
    )
    fireEvent.submit(getByText('解锁'))
    expect(submitted).toBe('secret')
  })
})
