'use client'
import { useEffect } from 'react'

const MESSAGE = '入力中の内容は保存されていません。このページを離れますか？'

// enabled のあいだ、画面を離れようとしたときに確認を出す。
// - リロード・タブを閉じる・別サイトへの移動: ブラウザ標準のダイアログ（文言は変えられない）
// - アプリ内のリンク: window.confirm
// ブラウザの「戻る」は対象外。
export function useUnsavedChangesGuard(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault()
    }

    // next/link のクリック処理より先に受け取れるよう、document の capture 段階で拾う
    const handleClick = (event: MouseEvent) => {
      // 新しいタブで開く操作（Cmd + クリックなど）は画面を離れないので対象外
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      if (!(event.target instanceof Element)) return
      const anchor = event.target.closest('a')
      if (!anchor || anchor.target === '_blank') return
      if (new URL(anchor.href).origin !== window.location.origin) return

      if (!window.confirm(MESSAGE)) {
        event.preventDefault()
        event.stopPropagation()
      }
    }

    window.addEventListener('beforeunload', handleBeforeUnload)
    document.addEventListener('click', handleClick, true)
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload)
      document.removeEventListener('click', handleClick, true)
    }
  }, [enabled])
}
