import { Bot, User } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'

interface ChatMessageProps {
  message: string
  isBot: boolean
  timestamp?: string
}

export function ChatMessage({ message, isBot, timestamp }: ChatMessageProps) {
  return (
    <div className={cn(
      "flex gap-3 mb-4",
      !isBot && "flex-row-reverse"
    )}>
      <div className={cn(
        "flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center",
        isBot 
          ? "bg-primary text-primary-foreground" 
          : "bg-muted text-muted-foreground"
      )}>
        {isBot ? (
          <Bot className="w-4 h-4" />
        ) : (
          <User className="w-4 h-4" />
        )}
      </div>
      
      <div className={cn(
        "flex flex-col gap-1 max-w-[80%]",
        !isBot && "items-end"
      )}>
        <Card className={cn(
          "p-3 rounded-lg",
          isBot 
            ? "bg-card border-card-border" 
            : "bg-primary text-primary-foreground border-primary"
        )} data-testid={`message-${isBot ? 'bot' : 'user'}`}>
          <p className="text-sm leading-relaxed whitespace-pre-wrap">
            {message}
          </p>
        </Card>
        
        {timestamp && (
          <span className="text-xs text-muted-foreground px-2">
            {timestamp}
          </span>
        )}
      </div>
    </div>
  )
}