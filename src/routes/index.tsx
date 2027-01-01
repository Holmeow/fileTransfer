import { createFileRoute } from '@tanstack/react-router'
import React, { JSX, useCallback, useState } from 'react'
import WebRTCPeerProvider from '../components/WebRTCProvider'
import DropZone from '../components/DropZone'
import UploadFileList from '../components/UploadFileList'
import Uploader from '../components/Uploader'
import PasswordField from '../components/PasswordField'
import StartButton from '../components/StartButton'
import { UploadedFile } from '../types'
import Spinner from '../components/Spinner'
import Wordmark from '../components/Wordmark'
import CancelButton from '../components/CancelButton'
import { useMemo } from 'react'
import { getFileName } from '../fs'
import TitleText from '../components/TitleText'
import SubtitleText from '../components/SubtitleText'
import { pluralize } from '../utils/pluralize'
import TermsAcceptance from '../components/TermsAcceptance'
import AddFilesButton from '../components/AddFilesButton'
// >>> fileTransfer:begin — user-selected relay/STUN profiles
import RelayProfilePicker from '../../custom/components/RelayProfilePicker'
import { RelayProfile, toIceServers } from '../../custom/relay-profiles'
// <<< fileTransfer:end

function PageWrapper({ children }: { children: React.ReactNode }): JSX.Element {
  return (
    <div className="flex flex-col items-center space-y-5 py-10 max-w-2xl mx-auto px-4">
      <Spinner direction="up" />
      <Wordmark />
      {children}
    </div>
  )
}

function InitialState({
  onDrop,
}: {
  onDrop: (files: UploadedFile[]) => void
}): JSX.Element {
  return (
    <PageWrapper>
      <div className="flex flex-col items-center space-y-1 max-w-md">
        <TitleText>Peer-to-peer file transfers in your browser.</TitleText>
      </div>
      <DropZone onDrop={onDrop} />
      <TermsAcceptance />
    </PageWrapper>
  )
}

function useUploaderFileListData(uploadedFiles: UploadedFile[]) {
  return useMemo(() => {
    return uploadedFiles.map((item) => ({
      fileName: getFileName(item),
      type: item.type,
    }))
  }, [uploadedFiles])
}

function ConfirmUploadState({
  uploadedFiles,
  password,
  onChangePassword,
  onCancel,
  onStart,
  onRemoveFile,
  onAddFiles,
  // >>> fileTransfer:begin — user-selected relay/STUN profiles
  profile,
  onChangeProfile,
  // <<< fileTransfer:end
}: {
  uploadedFiles: UploadedFile[]
  password: string
  onChangePassword: (pw: string) => void
  onCancel: () => void
  onStart: () => void
  onRemoveFile: (index: number) => void
  onAddFiles: (files: UploadedFile[]) => void
  // >>> fileTransfer:begin — user-selected relay/STUN profiles
  profile: RelayProfile | null
  onChangeProfile: (profile: RelayProfile) => void
  // <<< fileTransfer:end
}): JSX.Element {
  const fileListData = useUploaderFileListData(uploadedFiles)
  return (
    <PageWrapper>
      <TitleText>
        You are about to start uploading{' '}
        {pluralize(uploadedFiles.length, 'file', 'files')}.{' '}
        <AddFilesButton onAdd={onAddFiles} />
      </TitleText>
      <UploadFileList files={fileListData} onRemove={onRemoveFile} />
      <PasswordField value={password} onChange={onChangePassword} />
      {/* fileTransfer:begin — user-selected relay/STUN profiles */}
      <RelayProfilePicker value={profile} onChange={onChangeProfile} />
      {/* fileTransfer:end */}
      <div className="flex space-x-4">
        <CancelButton onClick={onCancel} />
        <StartButton onClick={onStart} />
      </div>
    </PageWrapper>
  )
}

function UploadingState({
  uploadedFiles,
  password,
  onStop,
  // >>> fileTransfer:begin — user-selected relay/STUN profiles
  iceServers,
  // <<< fileTransfer:end
}: {
  uploadedFiles: UploadedFile[]
  password: string
  onStop: () => void
  // >>> fileTransfer:begin — user-selected relay/STUN profiles
  iceServers: RTCIceServer[]
  // <<< fileTransfer:end
}): JSX.Element {
  const fileListData = useUploaderFileListData(uploadedFiles)
  return (
    <PageWrapper>
      <TitleText>
        You are uploading {pluralize(uploadedFiles.length, 'file', 'files')}.
      </TitleText>
      <SubtitleText>
        {/* fileTransfer:begin — branding */}
        Leave this tab open. fileTransfer does not store files.
        {/* fileTransfer:end */}
      </SubtitleText>
      <UploadFileList files={fileListData} />
      {/* fileTransfer:begin — user-selected relay/STUN profiles */}
      <WebRTCPeerProvider iceServers={iceServers}>
      {/* fileTransfer:end */}
        <Uploader files={uploadedFiles} password={password} onStop={onStop} />
      </WebRTCPeerProvider>
    </PageWrapper>
  )
}

export const Route = createFileRoute('/')({ component: UploadPage })

export function UploadPage(): JSX.Element {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([])
  const [password, setPassword] = useState('')
  const [uploading, setUploading] = useState(false)
  // >>> fileTransfer:begin — user-selected relay/STUN profiles
  const [profile, setProfile] = useState<RelayProfile | null>(null)
  const iceServers = useMemo(() => toIceServers(profile?.stunUrls || []), [profile])
  // <<< fileTransfer:end

  const handleDrop = useCallback((files: UploadedFile[]): void => {
    setUploadedFiles(files)
  }, [])

  const handleChangePassword = useCallback((pw: string) => {
    setPassword(pw)
  }, [])

  const handleStart = useCallback(() => {
    setUploading(true)
  }, [])

  const handleStop = useCallback(() => {
    setUploading(false)
  }, [])

  const handleCancel = useCallback(() => {
    setUploadedFiles([])
    setUploading(false)
  }, [])

  const handleRemoveFile = useCallback((index: number) => {
    setUploadedFiles((fs) => fs.filter((_, i) => i !== index))
  }, [])

  const handleAddFiles = useCallback((files: UploadedFile[]) => {
    setUploadedFiles((fs) => [...fs, ...files])
  }, [])

  if (!uploadedFiles.length) {
    return <InitialState onDrop={handleDrop} />
  }

  if (!uploading) {
    return (
      <ConfirmUploadState
        uploadedFiles={uploadedFiles}
        password={password}
        onChangePassword={handleChangePassword}
        onCancel={handleCancel}
        onStart={handleStart}
        onRemoveFile={handleRemoveFile}
        onAddFiles={handleAddFiles}
        // >>> fileTransfer:begin — user-selected relay/STUN profiles
        profile={profile}
        onChangeProfile={setProfile}
        // <<< fileTransfer:end
      />
    )
  }

  return (
    <UploadingState
      uploadedFiles={uploadedFiles}
      password={password}
      onStop={handleStop}
      // >>> fileTransfer:begin — user-selected relay/STUN profiles
      iceServers={iceServers}
      // <<< fileTransfer:end
    />
  )
}
