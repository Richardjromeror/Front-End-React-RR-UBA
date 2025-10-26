
import React from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface DeleteConfirmDialogProps {
    isOpen: boolean; 
    setIsOpen: (open: boolean) => void;
    productName: string; 
    productId: number; 
    onConfirm: () => void; 
}

export const DeleteConfirmDialog: React.FC<DeleteConfirmDialogProps> = ({
    isOpen,
    setIsOpen,
    productName,
    productId,
    onConfirm,
}) => {

    const handleConfirm = () => {
        onConfirm(); 
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle className="text-2xl text-red-600 flex items-center gap-2">
                        ⚠️ Confirmación de Eliminación
                    </DialogTitle>
                    <DialogDescription className="pt-2">
                        Estás a punto de eliminar permanentemente el producto **"{productName}"** (ID: {productId}).
                        <br/><br/>
                        **Esta acción es irreversible.** ¿Deseas continuar?
                    </DialogDescription>
                </DialogHeader>
                
                <DialogFooter className="flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2 pt-4">
                    <Button 
                        variant="outline" 
                        onClick={() => setIsOpen(false)}
                    >
                        Cancelar
                    </Button>
                    <Button 
                        variant="destructive" 
                        onClick={handleConfirm}
                        className="bg-red-600 hover:bg-red-700"
                    >
                        Sí, Eliminar Ahora
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};