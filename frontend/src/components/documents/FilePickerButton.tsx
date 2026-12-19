import { useRef } from 'react'
import { LoadingButton } from '@/components/LoadingButton'
import { Input } from '@/components/ui/input'

interface FilePickerButtonProps {
  isPending: boolean
  multiple?: boolean
  onPick: (files: Iterable<File>) => void
  children: string
}

/** Opens the files of the computer. A file input has no style of its own. */
export function FilePickerButton({
  isPending,
  multiple,
  onPick,
  children,
}: FilePickerButtonProps) {
  const input = useRef<HTMLInputElement>(null)

  return (
    <>
      <LoadingButton
        type="button"
        variant="outline"
        isPending={isPending}
        onClick={() => input.current?.click()}
      >
        {children}
      </LoadingButton>
      <Input
        ref={input}
        type="file"
        multiple={multiple}
        accept=".txt,.pdf,.docx"
        aria-label={children}
        className="hidden"
        onChange={({ target }) => {
          onPick(target.files ?? [])
          // The same file can be chosen again.
          target.value = ''
        }}
      />
    </>
  )
}
