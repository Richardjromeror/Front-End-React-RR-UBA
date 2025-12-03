"use client"

import Image from "next/image"
import { ShoppingBag, PhoneIcon as WhatsApp } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { Product } from "./shopping-cart"

interface ProductCardProps {
  product: Product
  onAddToCart: (product: Product) => void
  onWhatsAppOrder: (product: Product) => void
  isAdminView?: boolean;
}

export default function ProductCard({ product, onAddToCart, onWhatsAppOrder, isAdminView = false }: ProductCardProps) {
  return (
    <div className="group relative overflow-hidden rounded-lg border bg-background shadow-sm hover:shadow-md transition-shadow">
      <div className="aspect-square overflow-hidden">
        <Image
          src={product.image || "/placeholder.svg"}
          alt={product.name}
          width={400}
          height={400}
          className="object-cover transition-transform group-hover:scale-105"
        />
      </div>
      <div className="p-4">
        <h3 className="font-medium">{product.name}</h3>
        <p className="text-sm text-muted-foreground">{product.category}</p>
        
        <div className="flex items-center justify-between mt-2">
          <span className="font-bold">${product.price.toFixed(2)}</span>
          
          {!isAdminView && (
            <Button size="sm" variant="secondary" onClick={() => onAddToCart(product)}>
              <ShoppingBag className="h-4 w-4 mr-2" />
              Añadir
            </Button>
          )}
        </div>
        
        {!isAdminView && (
          <Button
            onClick={() => onWhatsAppOrder(product)}
            size="sm"
            className="w-full mt-2 bg-green-500 hover:bg-green-600"
          >
            <WhatsApp className="h-4 w-4 mr-2" />
            Pedir por WhatsApp
          </Button>
        )}
      </div>
    </div>
  )
}