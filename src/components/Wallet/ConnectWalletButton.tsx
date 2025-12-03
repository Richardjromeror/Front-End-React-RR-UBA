// components/ConnectWalletButton.tsx
import { useState, useEffect } from 'react';
import { ethers, BrowserProvider, Eip1193Provider } from 'ethers'; // Importaciones específicas de Ethers v6
import { web3Modal } from '../../lib/web3';

const ConnectWalletButton = () => {
  const [account, setAccount] = useState<string | null>(null);
  const [, setProvider] = useState<BrowserProvider | null>(null);

  const connectWallet = async () => {
    if (!web3Modal) return;

    try {
      const instance = await web3Modal.connect();
      
      // Cambio principal aquí: Usa BrowserProvider en lugar de Web3Provider
      const web3Provider = new ethers.BrowserProvider(instance as Eip1193Provider);
      setProvider(web3Provider);

      // La forma de obtener el signer y la dirección también ha cambiado ligeramente
      const signer = await web3Provider.getSigner();
      const userAddress = signer.address; // El signer ya tiene la propiedad 'address'
      setAccount(userAddress);

    } catch (error) {
      console.error("Error al conectar la billetera:", error);
    }
  };

  const disconnectWallet = async () => {
    if (web3Modal && web3Modal.clearCachedProvider) {
      await web3Modal.clearCachedProvider();
    }
    setAccount(null);
    setProvider(null);
  
    window.location.reload();
  };
  

  useEffect(() => {
    if (web3Modal?.cachedProvider) {
      connectWallet();
    }
  }, []);

  return (
    <div>
      {account ? (
        <div>
          <p>Conectado como: {`${account.substring(0, 6)}...${account.substring(account.length - 4)}`}</p>
          <button onClick={disconnectWallet}>Desconectar</button>
        </div>
      ) : (
        <button onClick={connectWallet}>Conectar Billetera</button>
      )}
    </div>
  );
};

export default ConnectWalletButton;