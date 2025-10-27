// next.config.js

import type { NextConfig } from "next";

const nextConfig = {
    // 1. CONFIGURACIÓN DEL PROXY (AÑADIR ESTO) ⬇️
    async rewrites() {
        return [
            {
                // La ruta que usarás en tu código (ej: fetch('/api/v1/catalogo'))
                source: '/api/v1/:path*', 
                // La URL de tu backend que no tiene HTTPS
                destination: 'http://35.175.110.236/api/:path*', 
            },
            {
                source: '/img/:path*', // Nuevo prefijo
                destination: 'http://35.175.110.236/storage/:path*', // URL de tu servidor de imágenes
            },
        ];
    },
    // 2. CONFIGURACIÓN DE LAS IMÁGENES (MODIFICAR PROTOCOLO) ⬇️
    images: {
        remotePatterns: [
            {
                // ¡CAMBIA 'https' a 'http' aquí!
                protocol: 'http', 
                hostname: '35.175.110.236',
                port: '',
                pathname: '/storage/productos/**',
            },
        ],
    },
};

export default nextConfig;