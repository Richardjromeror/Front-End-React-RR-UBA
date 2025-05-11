"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { X, Plus, Minus, ShoppingBag, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
  SheetClose,
} from "@/components/ui/sheet"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"

// Tipos
export interface Product {
  id: number
  name: string
  category: string
  price: number
  image: string
}

export interface CartItem extends Product {
  quantity: number
}

interface ShoppingCartProps {
  cartItems: CartItem[]
  onUpdateQuantity: (productId: number, newQuantity: number) => void
  onRemoveItem: (productId: number) => void
  onCheckout: () => void
  phoneNumber: string
}

// Componente para mostrar un ítem del carrito
const CartItem = ({
  item,
  onUpdateQuantity,
  onRemoveItem,
}: {
  item: CartItem
  onUpdateQuantity: (productId: number, newQuantity: number) => void
  onRemoveItem: (productId: number) => void
}) => {
  const handleIncrement = () => onUpdateQuantity(item.id, item.quantity + 1)
  const handleDecrement = () => {
    if (item.quantity > 1) {
      onUpdateQuantity(item.id, item.quantity - 1)
    } else {
      onRemoveItem(item.id)
    }
  }

  return (
    <div className="flex items-start gap-3">
      <div className="relative h-20 w-20 rounded-md overflow-hidden flex-shrink-0 border">
        <Image 
          src={item.image || "/placeholder.svg"} 
          alt={item.name} 
          fill 
          className="object-cover" 
        />
      </div>

      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-medium leading-tight">{item.name}</h4>
        <p className="text-xs text-muted-foreground">{item.category}</p>
        <p className="text-sm font-medium mt-1">${item.price.toFixed(2)}</p>
      </div>

      <div className="flex flex-col items-end gap-2">
        <button
          onClick={() => onRemoveItem(item.id)}
          className="text-muted-foreground hover:text-foreground"
          aria-label="Eliminar producto"
        >
          <X className="h-6 w-5" />
        </button>

        <div className="flex items-center border rounded-md">
          <button
            onClick={handleDecrement}
            className="p-1 hover:bg-muted"
            aria-label="Disminuir cantidad"
          >
            <Minus className="h-3 w-3" />
          </button>

          <span className="w-8 text-center text-sm">{item.quantity}</span>

          <button
            onClick={handleIncrement}
            className="p-1 hover:bg-muted"
            aria-label="Aumentar cantidad"
          >
            <Plus className="h-3 w-3" />
          </button>
        </div>
      </div>
    </div>
  )
}

// Componente para el resumen del pedido
const OrderSummary = ({ totalPrice }: { totalPrice: number }) => (
  <div className="space-y-2 ml-4">
    <div className="flex justify-between">
      <span className="text-sm">Subtotal</span>
      <span className="text-sm font-medium mr-2">${totalPrice.toFixed(2)}</span>
    </div>
    <div className="flex justify-between mr-2">
      <span className="text-sm">Envío</span>
      <span className="text-sm">Calculado al finalizar</span>
    </div>
    <Separator className="my-2" />
    <div className="flex justify-between">
      <span className="text-base font-medium">Total</span>
      <span className="text-base font-medium mr-2">${totalPrice.toFixed(2)}</span>
    </div>
  </div>
)

// Componente para el carrito vacío
const EmptyCart = () => (
  <div className="flex flex-col items-center justify-center h-[50vh] text-center px-4">
    <ShoppingBag className="h-12 w-12 text-muted-foreground mb-4" />
    <h3 className="text-lg font-medium">Tu carrito está vacío</h3>
    <p className="text-sm text-muted-foreground mt-1 mb-6">
      Añade algunos productos para comenzar tu pedido
    </p>
    <SheetClose asChild>
      <Button>Continuar Comprando</Button>
    </SheetClose>
  </div>
)

export default function ShoppingCart({
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
  phoneNumber,
}: ShoppingCartProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [totalItems, setTotalItems] = useState(0)
  const [totalPrice, setTotalPrice] = useState(0)

  // Calcular totales cuando cambia el carrito
  useEffect(() => {
    const items = cartItems.reduce((total, item) => total + item.quantity, 0)
    const price = cartItems.reduce((total, item) => total + item.price * item.quantity, 0)

    setTotalItems(items)
    setTotalPrice(price)
  }, [cartItems])

  // Función para enviar pedido por WhatsApp
  const handleWhatsAppCheckout = () => {
    if (cartItems.length === 0) {
      alert("Tu carrito está vacío")
      return
    }

    let message = "Hola, me gustaría hacer un pedido de los siguientes artículos:\n"

    cartItems.forEach((item) => {
      message += `\n- ${item.name} (Cantidad: ${item.quantity}) - $${(item.price * item.quantity).toFixed(2)}`
    })

    message += `\n\nTotal del pedido: $${totalPrice.toFixed(2)}`
    message += `\n\nEspero su respuesta. ¡Gracias!`

    window.open(`https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`, "_blank")
    onCheckout()
    setIsOpen(false)
  }

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="icon" className="relative" aria-label="Ver carrito">
          <ShoppingBag className="h-5 w-5" />
          {totalItems > 0 && (
            <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-primary text-[10px] font-medium text-primary-foreground flex items-center justify-center">
              {totalItems}
            </span>
          )}
        </Button>
      </SheetTrigger>
      
      <SheetContent className="flex flex-col w-full sm:max-w-md">
        <SheetHeader className="px-1 ml-2">
          <SheetTitle className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5" />
            Tu Carrito
            <span className="text-sm font-normal text-muted-foreground absolute left-1/2 transform -translate-x-1/2">
    {totalItems} {totalItems === 1 ? "artículo" : "artículos"}
  </span>
          </SheetTitle>
        </SheetHeader>

        <Separator className="my-4" />

        {cartItems.length === 0 ? (
          <EmptyCart />
        ) : (
          <div className="flex flex-col h-full">
            {/* Área de desplazamiento con altura fija */}
            <ScrollArea className="flex-1 max-h-[60vh] pr-4">
              <div className="space-y-4 py-2 ml-4">
                {cartItems.map((item) => (
                  <CartItem
                    key={item.id}
                    item={item}
                    onUpdateQuantity={onUpdateQuantity}
                    onRemoveItem={onRemoveItem}
                  />
                ))}
              </div>
            </ScrollArea>

            {/* Sección fija en la parte inferior */}
            <div className="mt-auto pt-4 border-t">
              <OrderSummary totalPrice={totalPrice} />

              <SheetFooter className="mt-4 sticky bottom-0 bg-background pb-4 pt-2">
                <Button 
                  className="w-full gap-2 bg-green-600 hover:bg-green-700" 
                  onClick={handleWhatsAppCheckout}
                >
                  Pedir por WhatsApp
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </SheetFooter>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
