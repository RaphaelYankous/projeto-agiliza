import './Button.css'

interface ButtonProps {
  label?: string
  text?: string
  color?: string
  onClick?: () => void
}

export function Button({ label, text, color, onClick }: ButtonProps) {
  const buttonText = label || text || 'Clique aqui'

  const customStyle = color ? { backgroundColor: color } : {}

  return (
    <button 
      className="custom-btn" 
      style={customStyle} 
      onClick={onClick}
    >
      {buttonText}
    </button>
  )
}