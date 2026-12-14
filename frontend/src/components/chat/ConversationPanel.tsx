import { MessagesSquare } from 'lucide-react'
import { useState } from 'react'
import { ConversationList } from '@/components/chat/ConversationList'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'

/** The list of conversations on small screens. */
export function ConversationPanel() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          size="icon-sm"
          aria-label="Conversations"
          className="lg:hidden"
        >
          <MessagesSquare aria-hidden />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="p-4">
        <SheetTitle>Conversations</SheetTitle>
        <SheetDescription className="sr-only">
          Ouvrez une conversation ou commencez-en une.
        </SheetDescription>
        <ConversationList onChoose={() => setIsOpen(false)} />
      </SheetContent>
    </Sheet>
  )
}
