"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { PhoneIcon as WhatsApp, X } from "lucide-react"

interface WhatsAppButtonProps {
  phoneNumber: string
  message?: string
}

export default function WhatsAppButton({
  phoneNumber,
  message = "Hola, me gustaría hacer un pedido de Nudoos.",
}: WhatsAppButtonProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  const handleWhatsAppClick = () => {
    window.open(`https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`, "_blank")
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      {isExpanded && (
        <div className="bg-white p-4 rounded-lg shadow-lg max-w-xs animate-in fade-in slide-in-from-bottom-5 duration-300">
          <div className="flex justify-between items-center mb-2">
            <h3 className="font-bold">Contactanos por WhatsApp</h3>
            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setIsExpanded(false)}>
              <X className="h-4 w-4" />
            </Button>
          </div>
          <p className="text-sm text-muted-foreground mb-3">
            Envíanos un mensaje para hacer un pedido personalizado.
          </p>
          <Button onClick={handleWhatsAppClick} className="w-full bg-green-500 hover:bg-green-600">
            <WhatsApp className="h-4 w-4 mr-2" />
            Enviar mensaje
          </Button>
        </div>
      )}
      <Button
        onClick={() => setIsExpanded(!isExpanded)}
        size="lg"
        className="rounded-full h-14 w-14 p-0 bg-green-500 hover:bg-green-600 shadow-lg"
      >
        <WhatsApp className="h-6 w-6 text-white" />
        <span className="sr-only">Contactanos por WhatsApp</span>
      </Button>
    </div>
  )
}
