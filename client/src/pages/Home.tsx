import { EduChatbot } from '@/components/EduChatbot'
import { ThemeProvider } from '@/components/ThemeProvider'

export default function Home() {
  return (
    <ThemeProvider>
      <EduChatbot />
    </ThemeProvider>
  )
}