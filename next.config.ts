import type { NextConfig } from "next";

const nextConfig = {
    images: {
        // Agrega tu IP pública de Laravel aquí
        remotePatterns: [
            {
                protocol: 'https',
                hostname: '35.175.110.236',
                port: '',
                pathname: '/storage/productos/**', // Opcional, pero recomendado
            },
        ],
        // Si usas una versión anterior a Next 13.4, usa 'domains':
        // domains: ['35.175.110.236'], 
    },
};

export default nextConfig;
