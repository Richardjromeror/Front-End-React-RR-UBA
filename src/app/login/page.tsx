'use client'; 

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from './login.module.css';
import { Button } from '@/components/ui/button';

const LARAVEL_API_URL = 'http://localhost:8000/api/login'; 

async function iniciarSesion(email: string, password: string) {
    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();

    const body = {
        email: cleanEmail,
        password: cleanPassword
    };

    const response = await fetch(LARAVEL_API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
        },
        body: JSON.stringify(body),
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Error desconocido al iniciar sesión.');
    }

    return data; 
}


export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false); 
    const router = useRouter();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (loading) return; 

        setError('');
        setLoading(true);

        try {
            const responseData = await iniciarSesion(email, password);
            const token = responseData.token;
            console.log('Login exitoso. Token:', token);

            localStorage.setItem('authToken', token);
            
            const userRole = responseData.user?.rol; 

            
            let redirectPath = '/';
            if (userRole === 'personal') {
                redirectPath = '/admin/dashboard'; 
            } else if (userRole === 'clientes') {
                redirectPath = '/cliente/perfil'; 
            }
            
            router.push(redirectPath); 
            
        } catch (err) {
            const errorMessage = (err instanceof Error) ? err.message : 'Error desconocido de la API.';
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.card}>
                
                <div className="text-center mb-6"> 
                    <Link href="/" className="inline-block" >
                        <img src="/nudos.png" alt="Logo" className="h-36 w-auto mx-auto" /> 
                    </Link>
                </div>

                <h2 className="text-3xl font-bold mb-6 text-center">Bienvenido de Nuevo</h2>
                <form onSubmit={handleLogin} className={styles.form}>
                    {error && <p className={styles.error}>{error}</p>}
                    
                    <div className={styles.formGroup}>
                        <label htmlFor="email">Email</label>
                        <input
                            type="email"
                            id="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)} 
                            required
                            disabled={loading}
                            placeholder="tu@correo.com"
                        />
                    </div>
                    
                    <div className={styles.formGroup}>
                        <label htmlFor="password">Contraseña</label>
                        <input
                            type="password"
                            id="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)} 
                            required
                            disabled={loading}
                            placeholder="••••••••"
                        />
                    </div>
                    
                    <Button type="submit" disabled={loading} className="w-full mt-4">
                        {loading ? 'Iniciando...' : 'Entrar'}
                    </Button>
                </form>
                
                {/* <p className="mt-4 text-center text-sm text-gray-600">
                    ¿No tienes cuenta? <Link href="/register" className="text-primary hover:underline">Regístrate</Link>
                </p> */}
            </div>
        </div>
    );
}