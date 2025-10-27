'use client';

import { useState, useEffect } from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { PlusCircle, Loader2, Pencil, ImageIcon } from 'lucide-react';
// Importa los componentes de Shadcn/ui
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label"; 
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";


// CONSTANTES Y TIPOS
const API_BASE_URL = "http://35.175.110.236";
const API_ENDPOINT = `${API_BASE_URL}/api/admin/productos`;

// Opciones de disponibilidad
type ProductAvailability = 'disponible' | 'agotado' | 'oculto';

interface ProductData {
    id?: number; 
    nombre: string;
    descripcion: string;
    precio: number;
    stock: number;
    categoria_id?: number;
    estado_disponibilidad: ProductAvailability;
    foto_principal?: FileList | string; 
}

interface ProductFormModalProps {
    mode: 'create' | 'edit';
    productToEdit?: ProductData; 
    onProductSaved: () => void;
}

export default function ProductFormModal({ mode, productToEdit, onProductSaved }: ProductFormModalProps) {
    
    // const MOCK_CATEGORIES = [
    //     { id: 1, nombre: 'Electrónica' },
    //     { id: 2, nombre: 'Ropa' },
    //     { id: 3, nombre: 'Hogar' },
    // ];
    
    const [isLoading, setIsLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [apiError, setApiError] = useState<string | null>(null);
    const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);


    const defaultValues: ProductData = productToEdit ? {
        ...productToEdit,
        precio: Number(productToEdit.precio),
        stock: Number(productToEdit.stock),
        //categoria_id: productToEdit.categoria_id || MOCK_CATEGORIES[0].id, 
        estado_disponibilidad: productToEdit.estado_disponibilidad || 'disponible',
    } : {
        nombre: '',
        descripcion: '',
        precio: 0,
        stock: 0,
        //categoria_id: MOCK_CATEGORIES[0].id, 
        estado_disponibilidad: 'disponible',
    };

    const { 
        register, 
        handleSubmit, 
        formState: { errors }, 
        reset, 
        setValue, 
        watch 
    } = useForm<ProductData>({ defaultValues });

    const watchedImageFile = watch('foto_principal');

    useEffect(() => {
        if (!isModalOpen) {
            reset(defaultValues);
            setApiError(null);
            setPreviewImageUrl(null); 
        } else {
            setValue('estado_disponibilidad', productToEdit?.estado_disponibilidad || 'disponible');

            if (mode === 'edit' && typeof productToEdit?.foto_principal === 'string') {
                setPreviewImageUrl(productToEdit.foto_principal);
            }
        }
    }, [isModalOpen, productToEdit, reset, setValue, mode]); 

    useEffect(() => {
        if (watchedImageFile && watchedImageFile instanceof FileList && watchedImageFile.length > 0) {
            const file = watchedImageFile[0];
            const url = URL.createObjectURL(file);
            setPreviewImageUrl(url);

            return () => {
                URL.revokeObjectURL(url);
            };
        } else if (mode === 'create') {
            setPreviewImageUrl(null);
        } else if (mode === 'edit' && productToEdit?.foto_principal && typeof productToEdit.foto_principal === 'string' && !watchedImageFile) {
            setPreviewImageUrl(productToEdit.foto_principal);
        }
    }, [watchedImageFile, mode, productToEdit]);


    const onSubmit: SubmitHandler<ProductData> = async (data) => {
        setIsLoading(true);
        setApiError(null);

        try {
            const token = localStorage.getItem('authToken');
            if (!token) {
                throw new Error("No autenticado. Por favor, inicie sesión.");
            }
            
            const formData = new FormData();
            formData.append('nombre', data.nombre);
            formData.append('descripcion', data.descripcion);
            formData.append('precio', String(data.precio));
            formData.append('stock', String(data.stock));
            formData.append('estado_disponibilidad', data.estado_disponibilidad);
            //formData.append('categoria_id', String(data.categoria_id)); 
            
            if (data.foto_principal && data.foto_principal instanceof FileList && data.foto_principal.length > 0) {
                formData.append('foto_principal', data.foto_principal[0]);
            }
            
            const isEditMode = mode === 'edit' && productToEdit?.id;
            const url = isEditMode ? `${API_ENDPOINT}/${productToEdit!.id}` : API_ENDPOINT;
            
            const requestMethod = 'POST'; 
            
            if (isEditMode) {
                formData.append('_method', 'POST'); 
            }

            const response = await fetch(url, {
                method: requestMethod,
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
                body: formData, 
            });

            if (!response.ok) {
                const errorData = await response.json();
                const errorMessage = errorData.message || 'Error desconocido al guardar el producto.';
                if (errorData.errors) {
                    const validationErrors = Object.values(errorData.errors).flat().join('; ');
                    throw new Error(`Validación: ${validationErrors}`);
                }
                throw new Error(errorMessage);
            }

            onProductSaved();
            setIsModalOpen(false);
            
        } catch (error: any) {
            console.error("Error al guardar el producto:", error);
            setApiError(error.message || 'Error al conectar con el servidor.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
            <DialogTrigger asChild>
                {mode === 'create' ? (
                    <Button size="lg" className="w-full max-w-sm">
                        <PlusCircle className="h-5 w-5 mr-2" /> Añadir Nuevo Producto
                    </Button>
                ) : (
                    <Button variant="secondary" size="sm" className="flex-1 text-xs">
                        Editar
                    </Button>
                )}
            </DialogTrigger>
            
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        {mode === 'create' ? <><PlusCircle className="h-5 w-5 text-primary" /> Crear Nuevo Producto</> : <><Pencil className="h-5 w-5 text-primary" /> Editar Producto {productToEdit?.id}</>}
                    </DialogTitle>
                </DialogHeader>
                
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="nombre">Nombre</Label>
                        <Input id="nombre" {...register('nombre', { required: 'El nombre es obligatorio' })} />
                        {errors.nombre && <p className="text-sm text-red-500">{errors.nombre.message}</p>}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="descripcion">Descripción</Label>
                        <Textarea id="descripcion" {...register('descripcion', { required: 'La descripción es obligatoria' })} />
                        {errors.descripcion && <p className="text-sm text-red-500">{errors.descripcion.message}</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="precio">Precio ($)</Label>
                            <Input 
                                id="precio" 
                                type="number" 
                                step="0.01"
                                {...register('precio', { required: 'El precio es obligatorio', valueAsNumber: true, min: { value: 0, message: 'El precio no puede ser negativo' } })} 
                            />
                            {errors.precio && <p className="text-sm text-red-500">{errors.precio.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="stock">Stock</Label>
                            <Input 
                                id="stock" 
                                type="number" 
                                {...register('stock', { required: 'El stock es obligatorio', valueAsNumber: true, min: { value: 0, message: 'El stock no puede ser negativo' } })} 
                            />
                            {errors.stock && <p className="text-sm text-red-500">{errors.stock.message}</p>}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                        {/* <div className="space-y-2">
                            <Label htmlFor="categoria_id">Categoría</Label>
                            <Select 
                                onValueChange={(value:string) => setValue('categoria_id', Number(value))}
                                defaultValue={String(productToEdit?.categoria_id || MOCK_CATEGORIES[0].id)}
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Selecciona Categoría" />
                                </SelectTrigger>
                                <SelectContent>
                                    {MOCK_CATEGORIES.map(cat => (
                                        <SelectItem key={cat.id} value={String(cat.id)}>{cat.nombre}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <input type="hidden" {...register('categoria_id', { valueAsNumber: true, required: 'La categoría es obligatoria' })} />
                            {errors.categoria_id && <p className="text-sm text-red-500">Debe seleccionar una categoría.</p>}
                        </div> */}
                        
                        <div className="space-y-2">
                            <Label htmlFor="estado_disponibilidad">Disponibilidad</Label>
                            <Select 
                                onValueChange={(value: ProductAvailability) => setValue('estado_disponibilidad', value)}
                                defaultValue={productToEdit?.estado_disponibilidad || 'disponible'}
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Estado" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="disponible">Disponible</SelectItem>
                                    <SelectItem value="agotado">Agotado</SelectItem>
                                    <SelectItem value="oculto">Oculto</SelectItem>
                                </SelectContent>
                            </Select>
                            <input type="hidden" {...register('estado_disponibilidad', { required: 'El estado es obligatorio' })} />
                            {errors.estado_disponibilidad && <p className="text-sm text-red-500">{errors.estado_disponibilidad.message}</p>}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="foto_principal">Foto Principal ({mode === 'edit' ? 'Deja vacío para no cambiar' : 'Obligatorio'})</Label>
                        
                        {previewImageUrl ? (
                            <div className="w-full h-48 mb-2 rounded-md overflow-hidden border border-muted">
                                <img 
                                    src={previewImageUrl} 
                                    alt="Vista previa" 
                                    className="w-full h-full object-contain bg-gray-50" 
                                />
                            </div>
                        ) : (
                            <div className="w-full h-48 mb-2 flex flex-col items-center justify-center rounded-md bg-muted border border-dashed text-muted-foreground p-4 text-center">
                                <ImageIcon className="h-8 w-8 mb-2" />
                                <span>{mode === 'edit' ? 'Selecciona una nueva imagen' : 'Sube la imagen principal'}</span>
                            </div>
                        )}

                        <Input 
                            id="foto_principal" 
                            type="file" 
                            accept="image/*"
                            {...register('foto_principal', { required: mode === 'create' ? 'La foto principal es obligatoria' : false })} 
                        />

                        {errors.foto_principal && <p className="text-sm text-red-500">Debe seleccionar una imagen.</p>}
                    </div>

                    {apiError && (
                        <div className="p-3 text-red-700 bg-red-100 border border-red-300 rounded-lg text-sm">
                            Error: {apiError}
                        </div>
                    )}

                    <Button type="submit" className="w-full mt-6" disabled={isLoading}>
                        {isLoading ? (
                            <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Guardando...</>
                        ) : (
                            mode === 'create' ? 'Crear Producto' : 'Guardar Cambios'
                        )}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}