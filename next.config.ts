import type { NextConfig } from "next";

const nextConfig = {
    // Agrega la configuración del host de tu API local
    images: {
        remotePatterns: [
            {
                protocol: 'http',
                hostname: '127.0.0.1',
                port: '8000', // Asegúrate de incluir el puerto
                pathname: '/storage/**' // Permite cualquier path dentro de /storage/
            },
        ],
    },
};

export default nextConfig;
