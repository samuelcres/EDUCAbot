import { EduChatbot } from '../EduChatbot'
import { ThemeProvider } from '../ThemeProvider'

export default function EduChatbotExample() {
  return (
    <ThemeProvider>
      <div className="w-full min-h-screen">
        <EduChatbot />
      </div>
    </ThemeProvider>
  )
}