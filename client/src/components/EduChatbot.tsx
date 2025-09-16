import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { WelcomeScreen } from './WelcomeScreen'
import { GDPRConsent } from './GDPRConsent'
import { ChoiceSelector } from './ChoiceSelector'
import { AreaSelector, type AreaSelectionData } from './AreaSelector'
import { ExperienceList } from './ExperienceList'
import { ChatInterface } from './ChatInterface'
import { ThemeToggle } from './ThemeToggle'
import { type Experience, type InsertExperience } from '@shared/schema'
import { apiRequest, queryClient } from '@/lib/queryClient'
import { useToast } from '@/hooks/use-toast'

type ChatStep = 'welcome' | 'gdpr' | 'choice' | 'area' | 'experiences' | 'chat'
type UserChoice = 'share' | 'learn'

interface Message {
  id: string
  content: string
  isBot: boolean
  timestamp: string
}

interface ChatState {
  step: ChatStep
  choice?: UserChoice
  areaData?: AreaSelectionData
  selectedExperience?: Experience
  messages: Message[]
  isTyping: boolean
}

export function EduChatbot() {
  const [state, setState] = useState<ChatState>({
    step: 'welcome',
    messages: [],
    isTyping: false
  })
  
  const { toast } = useToast()
  
  const saveExperienceMutation = useMutation({
    mutationFn: async (experienceData: InsertExperience) => {
      const response = await apiRequest('POST', '/api/experiences', experienceData)
      return response.json()
    },
    onSuccess: () => {
      toast({
        title: 'Experiencia guardada',
        description: 'Tu experiencia ha sido guardada exitosamente y estará disponible para otros maestros.',
      })
      // Reset to welcome after successful save
      setState({
        step: 'welcome',
        messages: [],
        isTyping: false
      })
      // Invalidate experiences cache to refresh the list
      queryClient.invalidateQueries({ queryKey: ['/api/experiences'] })
    },
    onError: (error) => {
      toast({
        title: 'Error al guardar',
        description: 'Hubo un problema al guardar tu experiencia. Por favor, inténtalo de nuevo.',
        variant: 'destructive',
      })
      console.error('Error saving experience:', error)
    }
  })

  const addMessage = (content: string, isBot: boolean) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      content,
      isBot,
      timestamp: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
    }
    
    setState(prev => ({
      ...prev,
      messages: [...prev.messages, newMessage]
    }))
  }

  const simulateBotResponse = (content: string, delay = 1500) => {
    setState(prev => ({ ...prev, isTyping: true }))
    
    setTimeout(() => {
      setState(prev => ({ ...prev, isTyping: false }))
      addMessage(content, true)
    }, delay)
  }

  const handleStart = () => {
    setState(prev => ({ ...prev, step: 'gdpr' }))
  }

  const handleGDPRAccept = () => {
    setState(prev => ({ ...prev, step: 'choice' }))
  }

  const handleGDPRDecline = () => {
    setState(prev => ({ ...prev, step: 'welcome' }))
    // In a real app, you might redirect to another page or show an alternative
  }

  const handleChoice = (choice: UserChoice) => {
    setState(prev => ({ ...prev, choice, step: 'area' }))
  }

  const handleAreaSelection = (areaData: AreaSelectionData) => {
    // If user chose 'learn', show experiences list first
    if (state.choice === 'learn') {
      setState(prev => ({ ...prev, areaData, step: 'experiences' }))
    } else {
      // If user chose 'share', go directly to chat
      setState(prev => ({ ...prev, areaData }))
      startChatSession(areaData)
    }
  }

  const startChatSession = (areaData: AreaSelectionData, experience?: Experience) => {
    setState(prev => ({ 
      ...prev, 
      step: 'chat',
      messages: [],
      selectedExperience: experience
    }))

    // Start chat with welcome message based on choice and area
    const areaNames = {
      diversidad: 'Atención a la Diversidad',
      metodologia: 'Metodología',
      convivencia: 'Convivencia',
      evaluacion: 'Evaluación'
    }

    let welcomeMessage = `¡Perfecto! Has elegido ${state.choice === 'share' ? 'compartir' : 'aprender sobre'} experiencias en ${areaNames[areaData.area as keyof typeof areaNames]}.`
    
    if (areaData.grade) {
      welcomeMessage += ` Para ${areaData.grade}º de primaria.`
    }
    
    if (areaData.subject) {
      welcomeMessage += ` En el área de ${areaData.subject}.`
    }

    if (state.choice === 'share') {
      welcomeMessage += '\n\n¿Podrías contarme sobre la experiencia que quieres compartir? Incluye todos los detalles que consideres relevantes.'
    } else if (experience) {
      welcomeMessage += `\n\nVas a discutir sobre: "${experience.title}"\n\n${experience.content}\n\n¿Qué aspectos de esta experiencia te gustaría profundizar o qué preguntas tienes al respecto?`
    } else {
      welcomeMessage += '\n\n¿Qué aspectos específicos te gustaría conocer o qué tipo de experiencias estás buscando?'
    }

    setTimeout(() => {
      addMessage(welcomeMessage, true)
    }, 500)
  }

  const handleSelectExperience = (experience: Experience) => {
    if (state.areaData) {
      startChatSession(state.areaData, experience)
    }
  }

  const handleStartGeneralChat = () => {
    if (state.areaData) {
      startChatSession(state.areaData)
    }
  }

  const handleBackToArea = () => {
    setState(prev => ({ ...prev, step: 'area' }))
  }

  const handleSendMessage = (message: string) => {
    addMessage(message, false)

    // Simulate bot processing and response
    const responses = [
      'Esa es una perspectiva muy interesante. ¿Podrías profundizar un poco más en esa idea?',
      'Gracias por compartir esa información. ¿Qué resultados obtuviste con esa metodología?',
      'Me parece una experiencia muy valiosa. ¿Enfrentaste algún desafío durante la implementación?',
      'Excelente punto. ¿Cómo crees que esto podría adaptarse a otros contextos educativos?',
      'Muy interesante. ¿Qué recomendaciones darías a otros maestros que quieran implementar algo similar?'
    ]

    const randomResponse = responses[Math.floor(Math.random() * responses.length)]
    simulateBotResponse(randomResponse)
  }

  const handleRestart = () => {
    setState({
      step: 'welcome',
      messages: [],
      isTyping: false
    })
  }

  const handleBack = () => {
    setState(prev => ({ ...prev, step: 'choice' }))
  }

  const handleBackFromGDPR = () => {
    setState(prev => ({ ...prev, step: 'welcome' }))
  }

  const handleBackFromChoice = () => {
    setState(prev => ({ ...prev, step: 'gdpr' }))
  }

  const handleBackFromChat = () => {
    // Go back to experiences if we came from there, otherwise to area
    const previousStep = state.choice === 'learn' ? 'experiences' : 'area'
    setState(prev => ({ ...prev, step: previousStep }))
  }

  const handleFinishExperience = () => {
    // Prevent multiple submissions while save is in progress
    if (saveExperienceMutation.isPending) return;
    
    if (!state.areaData || !state.messages.length) {
      toast({
        title: 'No hay contenido suficiente',
        description: 'Necesitas tener una conversación antes de guardar la experiencia.',
        variant: 'destructive',
      })
      return
    }

    // Extract user messages (not bot messages) for the experience content
    const userMessages = state.messages
      .filter(message => !message.isBot)
      .map(message => message.content)
      .join('\n\n')

    if (!userMessages.trim()) {
      toast({
        title: 'No hay contenido del usuario',
        description: 'No se encontró contenido de usuario para guardar.',
        variant: 'destructive',
      })
      return
    }

    // Create a title based on area and first part of user content
    const areaNames = {
      diversidad: 'Atención a la Diversidad',
      metodologia: 'Metodología', 
      convivencia: 'Convivencia',
      evaluacion: 'Evaluación'
    }

    const areaName = areaNames[state.areaData.area as keyof typeof areaNames] || state.areaData.area
    const firstWords = userMessages.split(' ').slice(0, 8).join(' ')
    const title = firstWords.length > 30 
      ? `Experiencia en ${areaName}: ${firstWords}...`
      : `Experiencia en ${areaName}: ${firstWords}`

    // Build the experience data
    const experienceData: InsertExperience = {
      title: title.slice(0, 200), // Ensure title isn't too long
      content: userMessages,
      area: state.areaData.area,
      grade: state.areaData.grade || null,
      subject: state.areaData.subject || null,
      authorId: null // Anonymous for now
    }

    // Save the experience
    saveExperienceMutation.mutate(experienceData)
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Theme toggle - Always visible */}
      <div className="fixed top-4 right-4 z-50">
        <ThemeToggle />
      </div>

      {/* Main content based on current step */}
      {state.step === 'welcome' && (
        <WelcomeScreen onStart={handleStart} />
      )}

      {state.step === 'gdpr' && (
        <div className="min-h-screen flex items-center justify-center p-4">
          <GDPRConsent onAccept={handleGDPRAccept} onDecline={handleGDPRDecline} onBack={handleBackFromGDPR} />
        </div>
      )}

      {state.step === 'choice' && (
        <div className="min-h-screen flex items-center justify-center p-4">
          <ChoiceSelector onChoice={handleChoice} onBack={handleBackFromChoice} />
        </div>
      )}

      {state.step === 'area' && state.choice && (
        <div className="min-h-screen flex items-center justify-center p-4">
          <AreaSelector 
            mode={state.choice} 
            onSubmit={handleAreaSelection} 
            onBack={handleBack}
          />
        </div>
      )}

      {state.step === 'experiences' && state.choice && state.areaData && (
        <div className="min-h-screen flex items-center justify-center p-4">
          <ExperienceList
            areaData={state.areaData}
            mode={state.choice}
            onBack={handleBackToArea}
            onStartChat={handleStartGeneralChat}
            onSelectExperience={handleSelectExperience}
          />
        </div>
      )}

      {state.step === 'chat' && (
        <div className="h-screen flex flex-col">
          <ChatInterface
            messages={state.messages}
            onSendMessage={handleSendMessage}
            onRestart={handleRestart}
            onBack={handleBackFromChat}
            onFinishExperience={state.choice === 'share' ? handleFinishExperience : undefined}
            isTyping={state.isTyping}
            disabled={saveExperienceMutation.isPending}
            isSaving={saveExperienceMutation.isPending}
          />
        </div>
      )}
    </div>
  )
}