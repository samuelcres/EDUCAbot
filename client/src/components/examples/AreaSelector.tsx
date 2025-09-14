import { AreaSelector, type AreaSelectionData } from '../AreaSelector'

export default function AreaSelectorExample() {
  const handleSubmit = (data: AreaSelectionData) => {
    console.log('Area selection:', data)
  }

  const handleBack = () => {
    console.log('Going back to choice selector')
  }

  return (
    <div className="w-full max-w-4xl mx-auto p-4 space-y-8">
      <div>
        <h3 className="text-lg font-semibold mb-4">Modo: Compartir experiencia</h3>
        <AreaSelector mode="share" onSubmit={handleSubmit} onBack={handleBack} />
      </div>
      
      <div>
        <h3 className="text-lg font-semibold mb-4">Modo: Aprender de otros</h3>
        <AreaSelector mode="learn" onSubmit={handleSubmit} onBack={handleBack} />
      </div>
    </div>
  )
}