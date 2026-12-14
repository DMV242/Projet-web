import { Share2 } from 'lucide-react'
import type { DocumentResource } from '@/api/mocks/document'
import { SharePanel } from '@/components/documents/sharing/SharePanel'
import { IconAction } from '@/components/IconAction'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'

interface ShareDialogProps {
  document: DocumentResource
}

export function ShareDialog({ document: { id, title } }: ShareDialogProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <IconAction icon={Share2} label="Partager" target={title} />
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100svh-2rem)] overflow-y-auto sm:max-w-[500px]">
        <DialogHeader className="min-w-0 pr-8">
          <DialogTitle>Partager le document</DialogTitle>
          <DialogDescription className="break-all">{title}</DialogDescription>
        </DialogHeader>
        <SharePanel documentId={id} />
      </DialogContent>
    </Dialog>
  )
}
