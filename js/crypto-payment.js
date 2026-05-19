// ============================================
// SISTEMA DE PAGAMENTO COM USDT (ARBITRUM)
// ============================================

// Configurações da rede Arbitrum
const ARBITRUM_CONFIG = {
    chainId: '0xa4b1', // 42161 em hex
    chainIdDecimal: 42161,
    chainName: 'Arbitrum One',
    nativeCurrency: { name: 'Ethereum', symbol: 'ETH', decimals: 18 },
    rpcUrls: ['https://arb1.arbitrum.io/rpc'],
    blockExplorerUrls: ['https://arbiscan.io/']
};

// Contrato USDT na Arbitrum (endereço real)
const USDT_CONTRACT = '0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9';

// Carteira do recebedor (SUBSTITUA PELA SUA)
const RECEIVER_WALLET = '0xSeuEnderecoAqui';

// Preços em USDT
const PLAN_PRICES = {
    pro: 29.90,
    premium: 59.90,
    enterprise: 199.90
};

// Verificar se o MetaMask está instalado
function isMetaMaskInstalled() {
    return typeof window.ethereum !== 'undefined';
}

// Conectar MetaMask
async function connectMetaMask() {
    if (!isMetaMaskInstalled()) {
        toast.error('MetaMask não está instalado! Instale a extensão para continuar.');
        window.open('https://metamask.io/download/', '_blank');
        return null;
    }
    
    try {
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        const chainId = await window.ethereum.request({ method: 'eth_chainId' });
        
        // Verificar se está na rede Arbitrum
        if (chainId !== ARBITRUM_CONFIG.chainId) {
            await switchToArbitrum();
        }
        
        return accounts[0];
    } catch (error) {
        console.error('Erro ao conectar MetaMask:', error);
        toast.error('Erro ao conectar MetaMask. Tente novamente.');
        return null;
    }
}

// Trocar para rede Arbitrum
async function switchToArbitrum() {
    try {
        await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: ARBITRUM_CONFIG.chainId }]
        });
    } catch (error) {
        if (error.code === 4902) {
            await window.ethereum.request({
                method: 'wallet_addEthereumChain',
                params: [ARBITRUM_CONFIG]
            });
        } else {
            throw error;
        }
    }
}

// Obter saldo de USDT
async function getUSDTBalance(address) {
    try {
        const iface = new ethers.Interface([
            'function balanceOf(address) view returns (uint256)',
            'function decimals() view returns (uint8)'
        ]);
        
        const decimals = 6; // USDT tem 6 decimais
        const balance = await window.ethereum.request({
            method: 'eth_call',
            params: [{
                to: USDT_CONTRACT,
                data: iface.encodeFunctionData('balanceOf', [address])
            }, 'latest']
        });
        
        const balanceBN = ethers.BigNumber.from(balance);
        return parseFloat(ethers.formatUnits(balanceBN, decimals));
    } catch (error) {
        console.error('Erro ao obter saldo:', error);
        return 0;
    }
}

// Transferir USDT
async function transferUSDT(to, amount) {
    const iface = new ethers.Interface([
        'function transfer(address to, uint256 amount) returns (bool)'
    ]);
    
    const decimals = 6;
    const amountInWei = ethers.parseUnits(amount.toString(), decimals);
    
    const transaction = {
        to: USDT_CONTRACT,
        from: window.ethereum.selectedAddress,
        data: iface.encodeFunctionData('transfer', [to, amountInWei])
    };
    
    try {
        const txHash = await window.ethereum.request({
            method: 'eth_sendTransaction',
            params: [transaction]
        });
        
        return txHash;
    } catch (error) {
        console.error('Erro na transferência:', error);
        throw error;
    }
}

// Aguardar confirmação da transação
async function waitForTransaction(txHash) {
    return new Promise((resolve) => {
        const interval = setInterval(async () => {
            try {
                const receipt = await window.ethereum.request({
                    method: 'eth_getTransactionReceipt',
                    params: [txHash]
                });
                
                if (receipt && receipt.status === '0x1') {
                    clearInterval(interval);
                    resolve(true);
                } else if (receipt && receipt.status === '0x0') {
                    clearInterval(interval);
                    resolve(false);
                }
            } catch (error) {
                console.error('Erro ao verificar transação:', error);
            }
        }, 3000);
    });
}

// Mostrar modal de pagamento crypto
async function showCryptoPaymentModal(plan) {
    const planName = plan.name;
    const planPrice = plan.price;
    const usdtAmount = planPrice; // USDT é 1:1 com USD
    
    const modal = document.createElement('div');
    modal.className = 'crypto-modal';
    modal.innerHTML = `
        <div class="crypto-modal-content">
            <div class="crypto-modal-header">
                <h2><i class="fab fa-bitcoin"></i> Pagamento com USDT (Arbitrum)</h2>
                <button class="crypto-modal-close" onclick="this.closest('.crypto-modal').remove()">&times;</button>
            </div>
            
            <div class="crypto-plan-info">
                <div class="plan-name">${planName}</div>
                <div class="plan-amount">${usdtAmount} USDT</div>
                <div class="plan-network">Rede: Arbitrum One</div>
            </div>
            
            <div class="crypto-steps">
                <div class="step" id="step1">
                    <div class="step-number">1</div>
                    <div class="step-content">
                        <h4>Conectar carteira</h4>
                        <p>Conecte sua carteira MetaMask na rede Arbitrum</p>
                        <button class="btn-connect-wallet" id="connectWalletBtn">
                            <i class="fab fa-metamask"></i> Conectar MetaMask
                        </button>
                    </div>
                </div>
                
                <div class="step" id="step2" style="display: none;">
                    <div class="step-number">2</div>
                    <div class="step-content">
                        <h4>Confirmar pagamento</h4>
                        <p>Valor: <strong>${usdtAmount} USDT</strong></p>
                        <p>Para: <strong>${RECEIVER_WALLET.substring(0, 6)}...${RECEIVER_WALLET.substring(38)}</strong></p>
                        <button class="btn-confirm-payment" id="confirmPaymentBtn">
                            <i class="fas fa-check"></i> Confirmar Pagamento
                        </button>
                    </div>
                </div>
                
                <div class="step" id="step3" style="display: none;">
                    <div class="step-number">3</div>
                    <div class="step-content">
                        <h4>Processando...</h4>
                        <div class="loading-spinner"></div>
                        <p id="txStatus">Aguardando confirmação da transação...</p>
                    </div>
                </div>
                
                <div class="step" id="step4" style="display: none;">
                    <div class="step-number">✓</div>
                    <div class="step-content">
                        <h4>Pagamento confirmado!</h4>
                        <p>Seu plano foi ativado com sucesso.</p>
                        <button class="btn-finish" id="finishBtn">Ir para o Dashboard</button>
                    </div>
                </div>
            </div>
            
            <div class="crypto-info">
                <i class="fas fa-info-circle"></i>
                <span>Certifique-se de ter USDT na rede Arbitrum em sua carteira.</span>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    modal.classList.add('show');
    
    let userAddress = null;
    
    // Evento do botão conectar
    document.getElementById('connectWalletBtn').onclick = async () => {
        userAddress = await connectMetaMask();
        if (userAddress) {
            document.getElementById('step1').style.display = 'none';
            document.getElementById('step2').style.display = 'flex';
            
            // Verificar saldo
            const balance = await getUSDTBalance(userAddress);
            if (balance < usdtAmount) {
                toast.error(`Saldo insuficiente! Você tem ${balance.toFixed(2)} USDT.`);
                document.getElementById('confirmPaymentBtn').disabled = true;
            } else {
                document.getElementById('confirmPaymentBtn').disabled = false;
            }
        }
    };
    
    // Evento do botão confirmar pagamento
    document.getElementById('confirmPaymentBtn').onclick = async () => {
        document.getElementById('step2').style.display = 'none';
        document.getElementById('step3').style.display = 'flex';
        
        try {
            // Realizar transferência
            const txHash = await transferUSDT(RECEIVER_WALLET, usdtAmount);
            document.getElementById('txStatus').innerHTML = `Transação enviada! Hash: ${txHash.substring(0, 10)}...<br>Aguardando confirmação...`;
            
            // Aguardar confirmação
            const confirmed = await waitForTransaction(txHash);
            
            if (confirmed) {
                document.getElementById('step3').style.display = 'none';
                document.getElementById('step4').style.display = 'flex';
                
                // Salvar plano no localStorage
                localStorage.setItem('nexus_user_plan', planName.toLowerCase());
                localStorage.setItem('nexus_user_plan_name', planName);
                localStorage.setItem('nexus_user_plan_price', usdtAmount);
                localStorage.setItem('nexus_payment_tx', txHash);
                
                toast.success(`✅ Plano ${planName} ativado com sucesso!`);
                
                // Atualizar sidebar
                if (typeof updateSidebarUser === 'function') updateSidebarUser();
                if (typeof initSidebarLocker === 'function') initSidebarLocker();
            } else {
                toast.error('❌ Falha na transação. Tente novamente.');
                document.getElementById('step3').style.display = 'none';
                document.getElementById('step2').style.display = 'flex';
            }
        } catch (error) {
            console.error('Erro no pagamento:', error);
            toast.error('Erro ao processar pagamento. Tente novamente.');
            document.getElementById('step3').style.display = 'none';
            document.getElementById('step2').style.display = 'flex';
        }
    };
    
    // Evento do botão finalizar
    document.getElementById('finishBtn').onclick = () => {
        modal.remove();
        window.location.reload();
    };
}

// CSS do modal (adicionar dinamicamente)
function addCryptoModalStyles() {
    if (document.getElementById('crypto-modal-styles')) return;
    
    const style = document.createElement('style');
    style.id = 'crypto-modal-styles';
    style.textContent = `
        .crypto-modal {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.85);
            backdrop-filter: blur(8px);
            z-index: 10002;
            display: none;
            align-items: center;
            justify-content: center;
        }
        .crypto-modal.show { display: flex; }
        .crypto-modal-content {
            background: linear-gradient(145deg, #1e293b, #0f172a);
            border-radius: 32px;
            max-width: 500px;
            width: 90%;
            padding: 2rem;
            border: 1px solid #f59e0b;
        }
        .crypto-modal-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 1.5rem;
        }
        .crypto-modal-header h2 { color: #f59e0b; font-size: 1.3rem; }
        .crypto-modal-close {
            background: none;
            border: none;
            color: #94a3b8;
            font-size: 1.5rem;
            cursor: pointer;
        }
        .crypto-plan-info {
            text-align: center;
            padding: 1rem;
            background: rgba(245,158,11,0.1);
            border-radius: 20px;
            margin-bottom: 1.5rem;
        }
        .plan-name { font-size: 1.2rem; font-weight: 600; }
        .plan-amount { font-size: 2rem; font-weight: 700; color: #f59e0b; }
        .plan-network { font-size: 0.8rem; color: #8ca3cf; }
        .crypto-steps { margin: 1.5rem 0; }
        .step {
            display: flex;
            gap: 1rem;
            margin-bottom: 1rem;
            padding: 1rem;
            background: rgba(15,23,42,0.6);
            border-radius: 16px;
        }
        .step-number {
            width: 35px;
            height: 35px;
            background: #3b82f6;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: bold;
            color: white;
        }
        .step-content { flex: 1; }
        .step-content h4 { margin-bottom: 0.5rem; }
        .step-content p { font-size: 0.85rem; color: #8ca3cf; }
        .btn-connect-wallet, .btn-confirm-payment {
            background: linear-gradient(95deg, #f59e0b, #ef4444);
            border: none;
            padding: 0.6rem 1rem;
            border-radius: 40px;
            color: white;
            cursor: pointer;
            margin-top: 0.5rem;
        }
        .loading-spinner {
            width: 30px;
            height: 30px;
            border: 3px solid #2d3a5e;
            border-top-color: #f59e0b;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin: 0.5rem 0;
        }
        @keyframes spin {
            to { transform: rotate(360deg); }
        }
        .crypto-info {
            font-size: 0.75rem;
            color: #8ca3cf;
            padding: 0.8rem;
            background: rgba(245,158,11,0.1);
            border-radius: 12px;
            display: flex;
            gap: 0.5rem;
        }
        .btn-finish {
            background: linear-gradient(95deg, #22c55e, #16a34a);
            border: none;
            padding: 0.6rem 1rem;
            border-radius: 40px;
            color: white;
            cursor: pointer;
            width: 100%;
            margin-top: 1rem;
        }
    `;
    document.head.appendChild(style);
}

// Inicializar
addCryptoModalStyles();

// Exportar função
window.showCryptoPaymentModal = showCryptoPaymentModal;