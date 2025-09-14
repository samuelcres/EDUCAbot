import { ChoiceSelector } from '../ChoiceSelector'

export default function ChoiceSelectorExample() {
  const handleChoice = (choice: 'share' | 'learn') => {
    console.log('User choice:', choice)
  }

  return (
    <div className="w-full max-w-4xl mx-auto p-4">
      <ChoiceSelector onChoice={handleChoice} />
    </div>
  )
}