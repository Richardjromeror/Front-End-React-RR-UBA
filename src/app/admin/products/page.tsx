'use client';

import { useState, useEffect } from "react";
import Link from "next/link";
import { LogOut } from "lucide-react";
import toast, { Toaster } from 'react-hot-toast';
import { useRouter } from "next/navigation";

// Componentes internos
import ProductFormModal from "../components/product-form-modal"; 
import { DeleteConfirmDialog } from "../components/DeleteConfirmDialog"; // ⭐ IMPORTACIÓN DEL NUEVO MODAL

// Componentes de Shadcn/ui
import { Button } from "@/components/ui/button";
import ProductCard from "../../components/product-card"; 

// NO se necesitan las importaciones de AlertDialog si usas DeleteConfirmDialog.tsx
// import { AlertDialog, ... } from "@/components/ui/alert-dialog"; 

// CONSTANTES Y TIPOS (Ajusta si tus URLs son diferentes)
//const API_BASE_URL = "http://35.175.110.236";
const API_CATALOG_URL = `/api/v1/catalogo`;
// NOTA: Usamos /api/admin/productos/{id}/eliminar como se ve en tu función
const API_PRODUCT_DELETE_BASE_URL = `/api/v1/admin/productos`; 
const IMAGE_BASE_URL = `/img/`;

// Opciones de disponibilidad para mapeo
type ProductAvailability = 'disponible' | 'agotado' | 'oculto';

// INTERFACES DE LA API (RawProduct)
interface RawProduct {
    id: number;
    nombre: string;
    descripcion: string;
    precio: string; 
    stock: number;
    estado_disponibilidad: string; 
    foto_principal: string;
    categoria: { id: number; nombre: string; } | null;
    //imagenes: any[];
}

// INTERFACES LOCALES (Product) - Ampliado para edición
export interface Product {
    id: number;
    name: string;
    description: string; 
    price: number;
    stock: number; 
    category: string;
    category_id: number; 
    image: string;
    availability_status: ProductAvailability | string; 
}

const mapApiProductToLocalProduct = (rawProduct: RawProduct): Product => ({
    id: rawProduct.id,
    name: rawProduct.nombre,
    description: rawProduct.descripcion, 
    price: parseFloat(rawProduct.precio) || 0.00,
    stock: rawProduct.stock, 
    category: rawProduct.categoria?.nombre || 'General',
    category_id: rawProduct.categoria?.id || 1, 
    availability_status: rawProduct.estado_disponibilidad, 
    image: `${IMAGE_BASE_URL}${rawProduct.foto_principal}`,
});

export default function AdminProductsPage() {
    const [allProducts, setAllProducts] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [isCheckingAuth, setIsCheckingAuth] = useState(true);

    // ⭐ GESTIÓN DE ESTADO DEL MODAL DE ELIMINACIÓN
    const [productToDelete, setProductToDelete] = useState<{ id: number; name: string } | null>(null);

    const router = useRouter();

    // 1. COMPROBACIÓN Y REDIRECCIÓN DE AUTENTICACIÓN
    useEffect(() => {
        const token = localStorage.getItem('authToken');

        if (!token) {
            router.replace('/login');
            setIsCheckingAuth(false);
        } else {
            setIsLoggedIn(true);
            setIsCheckingAuth(false);
            fetchProducts();
        }
    }, [router]);

    const fetchProducts = async () => {
        setIsLoading(true);
        try {
            const response = await fetch(API_CATALOG_URL);
            if (!response.ok) {
                throw new Error(`Error HTTP: ${response.status}`);
            }
            const data: { status: string; data: RawProduct[] } = await response.json();

            if (data.status === 'success' && data.data) {
                const products = data.data.map(mapApiProductToLocalProduct);
                setAllProducts(products);
                setError(null);
            } else {
                setError('La API devolvió un error o datos vacíos.');
            }
        } catch (e) {
            console.error("Fallo al obtener productos:", e);
            setError('No se pudieron cargar los productos. Verifica tu servidor local.');
        } finally {
            setIsLoading(false);
        }
    };

    // ⭐ FUNCIÓN PARA ABRIR EL MODAL DE CONFIRMACIÓN
    const openDeleteDialog = (product: Product) => {
        setProductToDelete({ id: product.id, name: product.name });
    };

    const handleDeleteProduct = async () => {
    // Aseguramos que haya un producto para eliminar
    if (!productToDelete) return; 
    
    const { id: productId, name: productName } = productToDelete;
    
    const token = localStorage.getItem('authToken');
    if (!token) {
        // 1. REEMPLAZO DEL PRIMER ALERT
        toast.error("🔒 Error de Sesión: Por favor, inicie sesión nuevamente para realizar esta acción.", {
            duration: 4000,
        });
        setProductToDelete(null); // Cerrar el modal
        return;
    }

    try {
        // Se usa la ruta con /eliminar
        const response = await fetch(`${API_PRODUCT_DELETE_BASE_URL}/${productId}/eliminar`, {
            method: 'POST', 
            headers: {
                'Authorization': `Bearer ${token}`,
            },
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || `Ocurrió un error al intentar eliminar el producto: ${response.status}`);
        }

        // 2. REEMPLAZO DEL SEGUNDO ALERT (El que estaba en la línea de la imagen)
        toast.success(`✅ Éxito: El producto "${productName}" ha sido eliminado permanentemente.`, {
            duration: 5000, 
        });
        fetchProducts();
        
    } catch (error) {
        console.error("Error al eliminar el producto:", error);
        
        // 3. REEMPLAZO DEL TERCER ALERT (Añadido en el ejemplo anterior)
        toast.error(`❌ Falló la eliminación: ${error || "Error desconocido al eliminar el producto."}`, {
            duration: 6000,
        });

    } finally {
        setProductToDelete(null); // Cerrar el modal al finalizar la operación
    }
};

    const handleLogout = () => {
        localStorage.removeItem('authToken');
        setIsLoggedIn(false);
        router.replace('/');
    };

    if (isCheckingAuth) {
        return <div className="flex justify-center items-center h-screen text-xl text-primary">Verificando sesión...</div>;
    }

    if (!isLoggedIn) {
        return null; 
    }

    return (
        <div className="flex min-h-screen flex-col w-full bg-background">

            <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                <div className="container flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
                    <Link href="/" className="flex items-center gap-2 text-xl font-bold text-primary">
                        <img src="/nudos.png" alt="Logo" className="h-24 w-auto" />
                        <span className="hidden sm:inline">Panel Admin</span>
                    </Link>

                    <nav className="flex items-center gap-6">
                        <Link
                            href="/admin/products"
                            className="text-sm font-medium transition-colors text-primary border-b-2 border-primary pb-1"
                        >
                            Productos
                        </Link>
                    </nav>

                    <div className="flex items-center gap-3 sm:gap-4">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={handleLogout}
                            className="text-red-600 hover:text-red-700 border-red-300"
                        >
                            <LogOut className="h-4 w-4 mr-2" /> Cerrar Sesión
                        </Button>
                    </div>
                </div>
            </header>

            {/* SECCIÓN DEL BOTÓN "Añadir Nuevo" */}
            <div className="w-full py-6 md:py-8 bg-muted/50 border-b border-t border-muted">
                <div className="container px-4 sm:px-6 lg:px-8 flex justify-center">
                    <ProductFormModal 
                        mode="create" 
                        onProductSaved={fetchProducts} 
                    />
                </div>
            </div>

            <main className="flex-1 w-full">
                <section id="admin-productos" className="py-12 md:py-20 bg-muted/10 min-h-screen">
                    <div className="container px-4 sm:px-6 lg:px-8 space-y-8 md:space-y-12">
                        <h1 className="text-3xl font-bold tracking-tight text-center sm:text-left">Catálogo de Productos para Gestión ({allProducts.length})</h1>

                        {isLoading && <p className="text-center text-lg text-muted-foreground">Cargando productos...</p>}
                        {error && <p className="text-center text-lg text-red-500">{error}</p>}

                        {!isLoading && !error && allProducts.length > 0 && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
                                {allProducts.map((product) => (

                                    <div
                                        key={product.id}
                                        className="relative group flex flex-col h-full rounded-xl overflow-hidden shadow-lg bg-card border border-muted/50"
                                    >
                                        
                                        <div className={`absolute top-2 right-2 px-2 py-1 rounded-full text-xs font-semibold 
                                            ${product.availability_status === 'disponible' ? 'bg-green-100 text-green-700' : 
                                              product.availability_status === 'agotado' ? 'bg-yellow-100 text-yellow-700' : 
                                              'bg-gray-100 text-gray-700'}`
                                        }>
                                            {product.availability_status.charAt(0).toUpperCase() + product.availability_status.slice(1)}
                                        </div>

                                        <div className="flex-1">
                                            <ProductCard
                                                product={product}
                                                onAddToCart={() => { }}
                                                onWhatsAppOrder={() => { }}
                                                isAdminView={true} 
                                            />
                                        </div>

                                        <div className="p-3  flex items-center justify-between gap-2 border-t border-muted mt-auto">
                                            
                                            {/* Botón de Editar usando el Modal */}
                                            <ProductFormModal
                                                mode="edit"
                                                productToEdit={{
                                                    id: product.id,
                                                    nombre: product.name,
                                                    descripcion: product.description,
                                                    precio: product.price,
                                                    stock: product.stock,
                                                    categoria_id: product.category_id,
                                                    estado_disponibilidad: product.availability_status as ProductAvailability,
                                                    foto_principal: product.image,
                                                }}
                                                onProductSaved={fetchProducts} 
                                            />
                                            
                                            {/* ⭐ BOTÓN QUE ABRE EL NUEVO MODAL DE CONFIRMACIÓN */}
                                            <Button
                                                variant="destructive"
                                                size="sm"
                                                className="flex-1 text-xs"
                                                onClick={() => openDeleteDialog(product)} 
                                            >
                                                Eliminar
                                            </Button>
                                            {/* FIN DEL BOTÓN DE ELIMINAR */}

                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                        {!isLoading && !error && allProducts.length === 0 && (
                            <p className="text-center text-lg text-muted-foreground">No hay productos disponibles en este momento.</p>
                        )}
                    </div>
                </section>
            </main>
            
            <footer className="border-t py-6 bg-background">
                <div className="container text-center text-sm text-muted-foreground">
                    Panel de Administración Nudos © 2025
                </div>
            </footer>

            {/* ⭐ COMPONENTE DEL MODAL DE CONFIRMACIÓN */}
            <DeleteConfirmDialog
                isOpen={!!productToDelete} // Abierto si productToDelete no es null
                setIsOpen={() => setProductToDelete(null)} // Función para cerrar
                productName={productToDelete?.name || ''} // Nombre del producto (si existe)
                productId={productToDelete?.id || 0} // ID del producto (si existe)
                onConfirm={handleDeleteProduct} // La función que hace la llamada a la API
            />
        </div>
    );
}