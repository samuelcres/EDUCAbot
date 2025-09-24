import { Bot } from 'lucide-react'
import { Card } from '@/components/ui/card'

export function TypingIndicator() {
  return (
    <div className="flex gap-3 mb-4">
      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
        <Bot className="w-4 h-4" />
      </div>
      
      <Card className="p-3 rounded-lg bg-card border-card-border" data-testid="typing-indicator">
        <div className="flex items-center gap-1">
          <div className="flex gap-1">
            <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce [animation-delay:0ms]"></div>
            <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce [animation-delay:150ms]"></div>
            <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce [animation-delay:300ms]"></div>
          </div>
          <span className="text-xs text-muted-foreground ml-2">EDUCAbot está escribiendo...</span>
        </div>
      </Card>
    </div>
  )
}