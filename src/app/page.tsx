'use client';

import type React from "react"
import { useState, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { ChevronRight, CheckCircle, Instagram, Facebook, Twitter, Menu, X, User, LogOut } from "lucide-react"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import WhatsAppButton from "./components/whatsapp-button"
import ProductCard from "./components/product-card"
import ScrollToTop from "./components/scroll-to-top"
import ShoppingCart, { type CartItem, type Product } from "./components/shopping-cart"
import ConnectWalletButton from '../components/Wallet/ConnectWalletButton';

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel"


const WHATSAPP_NUMBER = "584120130202"
const API_BASE_URL = "http://35.175.110.236";
const API_CATALOG_URL = `${API_BASE_URL}/api/catalogo`;
const IMAGE_BASE_URL = `${API_BASE_URL}/storage/`

interface RawProduct {
  id: number;
  nombre: string;
  descripcion: string;
  precio: string;
  stock: number;
  estado_disponibilidad: string;
  foto_principal: string;
  categoria: {
    id: number;
    nombre: string;
  } | null;
  imagenes: any[];
}

interface HeroImage {
  src: string;
  alt: string;
  priority?: boolean;
}


const categories = [
  {
    id: 1,
    name: "Carteras",
    image: "/cartera/morado.png",
  },
  {
    id: 2,
    name: "LLaveros",
    image: "/llaveros.png",
  },
  {
    id: 3,
    name: "Funda para AirPods",
    image: "/fundas.png",
  },
]


export default function Home() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [carouselApi, setCarouselApi] = useState<CarouselApi>()
  const [currentSlide, setCurrentSlide] = useState(0)
  const [cartItems, setCartItems] = useState<CartItem[]>([])

  const [allProducts, setAllProducts] = useState<Product[]>([]) 
  const [isLoading, setIsLoading] = useState(true) 
  const [error, setError] = useState<string | null>(null) 
  const [showAllProducts, setShowAllProducts] = useState(false) 

  const [heroImages, setHeroImages] = useState<HeroImage[]>([]) 

  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const router = useRouter() // Inicializar router


  const mapApiProductToLocalProduct = (rawProduct: RawProduct): Product => ({
    id: rawProduct.id,
    name: rawProduct.nombre,
    category: rawProduct.categoria?.nombre || 'General',
    price: parseFloat(rawProduct.precio) || 0.00,
    image: `${IMAGE_BASE_URL}${rawProduct.foto_principal}`,
  });

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch(API_CATALOG_URL);
        if (!response.ok) {
          throw new Error(`Error HTTP: ${response.status}`);
        }
        const data: { status: string; data: RawProduct[] } = await response.json();

        if (data.status === 'success' && data.data) {
          
          const rawHeroData = data.data.slice(0, 5); 
          const mappedHeroImages = rawHeroData.map((product, index) => ({
              src: `${IMAGE_BASE_URL}${product.foto_principal}`, 
              alt: `Producto Destacado: ${product.nombre}`,
              priority: index === 0, 
          }));
          setHeroImages(mappedHeroImages);
          
          const availableProducts = data.data
            .filter(p => p.stock > 0 && p.estado_disponibilidad === 'disponible')
            .map(mapApiProductToLocalProduct);

          setAllProducts(availableProducts);
          setError(null);
        } else {
          setError('La API devolvió un error o datos vacíos.');
        }
      } catch (e) {
        console.error("Fallo al obtener productos:", e);
        setError('No se pudieron cargar los productos. Por favor, verifica tu servidor local.');
        setHeroImages([{ src: "/placeholder.svg", alt: "Error de carga", priority: true }]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProducts();
  }, []);
  
  useEffect(() => {
    const token = localStorage.getItem('authToken')
    setIsLoggedIn(!!token)
  }, [])
  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
        if (isDropdownOpen && !(event.target as HTMLElement).closest('.auth-toggle-desktop')) {
            setIsDropdownOpen(false)
        }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [isDropdownOpen])

  useEffect(() => {
    if (!carouselApi) {
      return
    }

    setCurrentSlide(carouselApi.selectedScrollSnap())

    carouselApi.on("select", () => {
      setCurrentSlide(carouselApi.selectedScrollSnap())
    })
  }, [carouselApi])

  const handleLogout = () => {
    localStorage.removeItem('authToken') 
    setIsLoggedIn(false) 
    setIsDropdownOpen(false) 
    router.replace('/')
  }

  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault()
    setIsMobileMenuOpen(false)

    const element = document.getElementById(id)
    if (element) {
      const headerOffset = 80 
      const elementPosition = element.getBoundingClientRect().top + window.pageYOffset
      const offsetPosition = elementPosition - headerOffset

      window.scrollTo({ top: offsetPosition, behavior: "smooth" })
    }
  }

  const handleAddToCart = (product: Product) => {
    setCartItems((prevItems) => {
      const itemExists = prevItems.find((item) => item.id === product.id)

      if (itemExists) {
        return prevItems.map((item) => (item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item))
      } else {
        return [...prevItems, { ...product, quantity: 1 }]
      }
    })
  }

  const handleUpdateQuantity = (productId: number, newQuantity: number) => {
    setCartItems((prevItems) =>
      prevItems.map((item) => (item.id === productId ? { ...item, quantity: newQuantity } : item)),
    )
  }

  const handleRemoveFromCart = (productId: number) => {
    setCartItems((prevItems) => prevItems.filter((item) => item.id !== productId))
  }

  const handleCheckout = () => {
    setCartItems([])
  }

  const handleSingleProductWhatsAppOrder = (product: Product) => {
    const message = `Hola, me gustaría hacer un pedido de: ${product.name} - $${product.price.toFixed(2)}`
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, "_blank")
  }


  const productsToDisplay = showAllProducts ? allProducts : allProducts.slice(0, 4);

  return (
    <div className="flex min-h-screen flex-col w-full bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2" onClick={() => setIsMobileMenuOpen(false)}>
            <img src="/nudos.png" alt="Logo" className="h-24 w-auto" />
          </Link>

          <nav className="hidden md:flex items-center gap-4 lg:gap-6">
            {isLoggedIn ? (
              <Link
                href="/admin/products"
                className="text-sm font-medium transition-colors hover:text-primary cursor-pointer"
              >
                Productos
              </Link>
            ) : (
              <>
                <a
                  href="#inicio"
                  onClick={(e) => scrollToSection(e, "inicio")}
                  className="text-sm font-medium transition-colors hover:text-primary cursor-pointer"
                >
                  Inicio
                </a>
                <a
                  href="#carteras"
                  onClick={(e) => scrollToSection(e, "carteras")}
                  className="text-sm font-medium transition-colors hover:text-primary cursor-pointer"
                >
                  Productos
                </a>
                <a
                  href="#billeteras"
                  onClick={(e) => scrollToSection(e, "billeteras")}
                  className="text-sm font-medium transition-colors hover:text-primary cursor-pointer"
                >
                  Categorías
                </a>
                <a
                  href="#contacto"
                  onClick={(e) => scrollToSection(e, "contacto")}
                  className="text-sm font-medium transition-colors hover:text-primary cursor-pointer"
                >
                  Contacto
                </a>
                <ConnectWalletButton />
              </>
            )}
          </nav>


          <div className="flex items-center gap-3 sm:gap-4">
            
            {!isLoggedIn && (
              <ShoppingCart
                cartItems={cartItems}
                onUpdateQuantity={handleUpdateQuantity}
                onRemoveItem={handleRemoveFromCart}
                onCheckout={handleCheckout}
                phoneNumber={WHATSAPP_NUMBER}
              />
            )}

            
            {isLoggedIn ? (
              <div className="relative auth-toggle-desktop hidden md:block">
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-full overflow-hidden size-10"
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  aria-label="Menú de usuario"
                >
                  <User className="h-5 w-5 text-primary" />
                </Button>

                {isDropdownOpen && (
                  <div className="absolute right-0 top-full mt-2 w-48 rounded-lg shadow-xl bg-background border border-gray-200 z-[60]">
                    <div className="p-1" role="menu">
                      <Link
                        href="/perfil"
                        onClick={() => setIsDropdownOpen(false)}
                        className="flex items-center gap-2 w-full px-4 py-2 text-sm text-foreground hover:bg-muted rounded-md transition-colors"
                        role="menuitem"
                      >
                        <User className="h-4 w-4" /> Mi Perfil
                      </Link>

                      <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-md transition-colors mt-1 border-t pt-2"
                        role="menuitem"
                      >
                        <LogOut className="h-4 w-4" /> Cerrar Sesión
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="ml-auto order-last text-sm font-medium transition-colors hover:text-primary cursor-pointer hidden md:block"
              >
                Iniciar Sesión
              </Link>
            )}


            <Button
              variant="outline"
              size="icon"
              className="md:hidden"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Abrir menú de navegación"
            >
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {isMobileMenuOpen && (
          <div className="md:hidden absolute top-16 left-0 w-full bg-background/95 border-b shadow-lg animate-in fade-in-20 slide-in-from-top-6">
            <nav className="container flex flex-col items-center gap-4 py-6">
              
              {isLoggedIn ? (
                <Link
                    href="/admin/products"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-base font-medium transition-colors hover:text-primary cursor-pointer"
                >
                    Productos
                </Link>
              ) : (
                <>
                  <a
                    href="#inicio"
                    onClick={(e) => scrollToSection(e, "inicio")}
                    className="text-base font-medium transition-colors hover:text-primary cursor-pointer"
                  >
                    Inicio
                  </a>
                  <a
                    href="#carteras"
                    onClick={(e) => scrollToSection(e, "carteras")}
                    className="text-base font-medium transition-colors hover:text-primary cursor-pointer"
                  >
                    Productos
                  </a>
                  <a
                    href="#billeteras"
                    onClick={(e) => scrollToSection(e, "billeteras")}
                    className="text-base font-medium transition-colors hover:text-primary cursor-pointer"
                  >
                    Categorías
                  </a>
                  <a
                    href="#contacto"
                    onClick={(e) => scrollToSection(e, "contacto")}
                    className="text-base font-medium transition-colors hover:text-primary cursor-pointer"
                  >
                    Contacto
                  </a>
                </>
              )}


              {isLoggedIn ? (
                <button
                  onClick={handleLogout}
                  className="text-base font-medium transition-colors text-red-600 hover:text-red-700 cursor-pointer pt-4 border-t w-full text-center"
                >
                  Cerrar Sesión
                </button>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setIsMobileMenuOpen(false)} // Cerrar menú al navegar
                  className="text-base font-medium transition-colors hover:text-primary cursor-pointer"
                >
                  Iniciar Sesión
                </Link>
              )}
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1 w-full">


        <section
          id="inicio"
          className="relative w-full overflow-hidden py-12 sm:py-20 md:py-28 bg-gradient-to-b from-background to-muted/20"
        >
          <div className="container px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center gap-8 md:gap-16">
            <div className="flex-1 space-y-5 md:space-y-7 text-center md:text-left">
              <div className="inline-block bg-muted/50 px-4 py-2 rounded-full mb-3">
                <p className="text-sm font-medium text-primary">Artesanía hecha con amor</p>
              </div>

              <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight leading-tight">
                <span className="text-primary">Productos</span> y Accesorios <br className="hidden sm:block" /> Hechos a Mano
              </h1>

              <p className="text-lg sm:text-xl text-muted-foreground max-w-lg mx-auto md:mx-0">
                Descubre piezas únicas tejidas con dedicación, donde cada puntada cuenta una historia.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 pt-6 justify-center md:justify-start">
                <Button size="lg" className="w-full sm:w-auto px-8 py-6 text-lg" onClick={(e) => scrollToSection(e as any, "carteras")}>
                  Ver Colección
                </Button>
                <Button size="lg" variant="outline" className="w-full sm:w-auto px-8 py-6 text-lg">
                  Personaliza el tuyo
                </Button>
              </div>

              <div className="pt-4 flex flex-wrap justify-center md:justify-start gap-4">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-primary" />
                  <span className="text-sm">Materiales premium</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-primary" />
                  <span className="text-sm">Hecho a mano</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-primary" />
                  <span className="text-sm">Envíos nacionales</span>
                </div>
              </div>
            </div>

            <div className="flex-1 relative w-full max-w-xs sm:max-w-sm md:max-w-md lg:max-w-xl mx-auto">
              <div className="relative group">
                <Carousel
                  setApi={setCarouselApi}
                  opts={{
                    loop: true,
                    align: "start",
                  }}
                  className="w-full rounded-2xl overflow-hidden shadow-2xl border-2 border-muted/50"
                >
                  <CarouselContent>
                    {heroImages.length > 0 ? (
                      heroImages.map((image, index) => (
                        <CarouselItem key={index} className="aspect-[3/4] md:aspect-[4/5]">
                          <div className="relative h-full w-full">
                            <Image
                              src={image.src || "/placeholder.svg"}
                              alt={image.alt}
                              fill
                              className="object-cover"
                              priority={image.priority || index === 0}
                              sizes="(max-width: 768px) 100vw, 50vw"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                          </div>
                        </CarouselItem>
                      ))
                    ) : (
                      <CarouselItem className="aspect-[3/4] md:aspect-[4/5] flex items-center justify-center bg-muted">
                        <p className="text-muted-foreground">Cargando imágenes...</p>
                      </CarouselItem>
                    )}
                  </CarouselContent>
                  {heroImages.length > 1 && (
                    <>
                      <CarouselPrevious className="absolute left-4 top-1/2 -translate-y-1/2 z-10 hidden sm:flex size-10 bg-background/80 hover:bg-background text-foreground border border-muted shadow-lg" />
                      <CarouselNext className="absolute right-4 top-1/2 -translate-y-1/2 z-10 hidden sm:flex size-10 bg-background/80 hover:bg-background text-foreground border border-muted shadow-lg" />
                    </>
                  )}
                </Carousel>

                {heroImages.length > 0 && (
                  <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 flex space-x-2 py-2 ">
                    {heroImages.map((_, index) => (
                      <button
                        key={index}
                        onClick={() => carouselApi?.scrollTo(index)}
                        className={`size-3 rounded-full ${currentSlide === index ? "bg-primary scale-125" : "bg-muted-foreground/30"
                          } transition-all duration-300 ease-in-out`}
                        aria-label={`Ir a imagen ${index + 1}`}
                      />
                    ))}
                  </div>
                )}
              </div>

              <div className="absolute -z-10 -right-10 -top-10 size-48 bg-primary/10 rounded-full blur-3xl" />
            </div>
          </div>

          <div className="absolute -z-20 -left-20 -bottom-20 size-64 bg-primary/5 rounded-full blur-3xl" />
          <div className="absolute -z-20 right-0 top-1/3 size-96 bg-muted/10 rounded-full blur-3xl" />
        </section>


        <section id="carteras" className="py-12 md:py-20 bg-muted/10">
          <div className="container px-4 sm:px-6 lg:px-8 space-y-8 md:space-y-12">
            <div className="flex flex-col sm:flex-row items-center justify-center sm:justify-between gap-2 text-center sm:text-left">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                {showAllProducts ? "Catálogo Completo" : "Productos Destacados"}
              </h2>

              {allProducts.length > 4 && (
                <button
                  onClick={() => setShowAllProducts(!showAllProducts)}
                  className="flex items-center text-sm font-medium text-primary hover:underline group"
                >
                  {showAllProducts ? (
                    <>
                      Mostrar Destacados <ChevronRight className="h-4 w-4 ml-1 transition-transform rotate-180 group-hover:rotate-0" />
                    </>
                  ) : (
                    <>
                      Ver todos <ChevronRight className="h-4 w-4 ml-1 transition-transform group-hover:translate-x-1" />
                    </>
                  )}
                </button>
              )}
            </div>

            {isLoading && <p className="text-center text-lg text-muted-foreground">Cargando productos...</p>}
            {error && <p className="text-center text-lg text-red-500">{error}</p>}

            {!isLoading && !error && allProducts.length === 0 && (
              <p className="text-center text-lg text-muted-foreground">No hay productos disponibles en este momento.</p>
            )}

            {!isLoading && productsToDisplay.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
                {productsToDisplay.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onAddToCart={handleAddToCart}
                    onWhatsAppOrder={handleSingleProductWhatsAppOrder}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        <section id="billeteras" className="py-12 md:py-20">
          <div className="container px-4 sm:px-6 lg:px-8 space-y-8 md:space-y-12">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-center">Explora por Categoría</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 md:gap-8">
              {categories.map((category) => (
                <Link
                  href="#"
                  key={category.id}
                  className="relative aspect-[4/3] sm:aspect-square md:aspect-[4/3] overflow-hidden rounded-lg group shadow-md hover:shadow-xl transition-shadow"
                >
                  <Image
                    src={category.image || "/placeholder.svg"}
                    alt={category.name}
                    fill
                    className="object-cover transition-transform group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center p-4">
                    <h3 className="text-white text-xl sm:text-2xl font-bold text-center">{category.name}</h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer id="contacto" className="border-t py-12 bg-background ml-4">
        <div className="container grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <h3 className="text-xl font-bold">nudos</h3>
            <p className="text-sm text-muted-foreground">
              Artesanía y diseño en cada una de nuestras carteras, hechas para durar y destacar.
            </p>
            <div className="flex gap-4">
              <Link href="https://www.instagram.com/nudoscrochet.ccs/" className="text-muted-foreground hover:text-foreground" target="_blank" rel="noopener noreferrer" >
                <Instagram className="h-5 w-5" />
                <span className="sr-only">Instagram</span>
              </Link>

              <Link href="#" className="text-muted-foreground hover:text-foreground">
                <Facebook className="h-5 w-5" />
                <span className="sr-only">Facebook</span>
              </Link>
              <Link href="#" className="text-muted-foreground hover:text-foreground">
                <Twitter className="h-5 w-5" />
                <span className="sr-only">Twitter</span>
              </Link>
            </div>
          </div>
          <div>
            <h4 className="font-medium mb-4">Productos</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="#" className="text-muted-foreground hover:text-foreground">
                  Carteras
                </Link>
              </li>
              <li>
                <Link href="#" className="text-muted-foreground hover:text-foreground">
                  Billeteras
                </Link>
              </li>
              <li>
                <Link href="#" className="text-muted-foreground hover:text-foreground">
                  Bolsos
                </Link>
              </li>
              <li>
                <Link href="#" className="text-muted-foreground hover:text-foreground">
                  Accesorios
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium mb-4">Empresa</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="#" className="text-muted-foreground hover:text-foreground">
                  Sobre Nosotros
                </Link>
              </li>
              <li>
                <Link href="#" className="text-muted-foreground hover:text-foreground">
                  Sostenibilidad
                </Link>
              </li>
              <li>
                <Link href="#" className="text-muted-foreground hover:text-foreground">
                  Prensa
                </Link>
              </li>
              <li>
                <Link href="#" className="text-muted-foreground hover:text-foreground">
                  Trabaja con nosotros
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium mb-4">Soporte</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="#" className="text-muted-foreground hover:text-foreground">
                  Contacto
                </Link>
              </li>
              <li>
                <Link href="#" className="text-muted-foreground hover:text-foreground">
                  FAQ
                </Link>
              </li>
              <li>
                <Link href="#" className="text-muted-foreground hover:text-foreground">
                  Envíos
                </Link>
              </li>
              <li>
                <Link href="#" className="text-muted-foreground hover:text-foreground">
                  Devoluciones
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="container mt-8 pt-8 border-t">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-muted-foreground">© 2025 Nudos. Todos los derechos reservados.</p>
            <div className="flex gap-4 text-sm">
              <Link href="#" className="text-muted-foreground hover:text-foreground">
                Términos
              </Link>
              <Link href="#" className="text-muted-foreground hover:text-foreground">
                Privacidad
              </Link>
              <Link href="#" className="text-muted-foreground hover:text-foreground">
                Cookies
              </Link>
            </div>
          </div>
        </div>
      </footer>

      {!isLoggedIn && <WhatsAppButton phoneNumber={WHATSAPP_NUMBER} />}
      <ScrollToTop />
    </div>
  )
}