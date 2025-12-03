// lib/web3.ts
import Web3Modal from 'web3modal';
import WalletConnectProvider from '@walletconnect/web3-provider';

// Opciones de proveedores de billeteras
const providerOptions = {
  walletconnect: {
    package: WalletConnectProvider,
    options: {
      infuraId: process.env.NEXT_PUBLIC_INFURA_ID // Reemplaza con tu ID de Infura u otro proveedor RPC
    }
  }
};

let web3Modal: Web3Modal | null = null;

if (typeof window !== 'undefined') {
  web3Modal = new Web3Modal({
    network: 'mainnet', // Opcional, puedes usar 'rinkeby', 'ropsten', etc.
    cacheProvider: true, // Opcional
    providerOptions, // Requerido
  });
}

export { web3Modal };