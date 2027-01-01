// >>> fileTransfer:begin — public infrastructure lists only; never contains private addresses or credentials
export const APP_NAME = 'fileTransfer'

// Public STUN servers used as background/connectivity candidates and for status probing.
// No private server address or credential is stored in this repository.
export const PUBLIC_STUN_SERVERS: string[] = [
  'stun:stun.miwifi.com:3478',
  'stun:stun.chat.bilibili.com:3478',
  'stun:stun.hitv.com:3478',
  'stun:stun.douyucdn.cn:18002',
  'stun:stun.cloudflare.com:3478',
  'stun:global.stun.twilio.com:3478',
  'stun:stun.l.google.com:19302',
]

export const NETWORK_CHECK_URLS = {
  v4: ['https://v4.ident.me/', 'https://ipv4.icanhazip.com/', 'https://api4.ipify.org/'],
  v6: ['https://v6.ident.me/', 'https://ipv6.icanhazip.com/', 'https://api6.ipify.org/'],
}

export const STATS_WINDOW_SECONDS = 300 // 5 minutes
// <<< fileTransfer:end
