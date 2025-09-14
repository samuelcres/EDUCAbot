import { WelcomeScreen } from '../WelcomeScreen'

export default function WelcomeScreenExample() {
  const handleStart = () => {
    console.log('Starting chat application')
  }

  return (
    <div className="w-full min-h-screen">
      <WelcomeScreen onStart={handleStart} />
    </div>
  )
}