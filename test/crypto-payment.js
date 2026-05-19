// ============================================
// SISTEMA DE PAGAMENTO COM USDT (ARBITRUM)
// ============================================

// Configurações da rede Arbitrum
const ARBITRUM_CONFIG = {
    chainId: '0xa4b1',
    chainIdDecimal: 42161,
    chainName: 'Arbitrum One',
    nativeCurrency: { name: 'Ethereum', symbol: 'ETH', decimals: 18 },
    rpcUrls: ['https://arb1.arbitrum.io/rpc'],
    blockExplorerUrls: ['https://arbiscan.io/']
};

// Contrato USDT na Arbitrum
const USDT_CONTRACT = '0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9';

// Carteira do recebedor (⚠️ SUBSTITUA PELA SUA)
const RECEIVER_WALLET = '0xSeuEnderecoAqui';

// ============================================
// PREÇOS DOS PLANOS (MENSAL E ANUAL)
// ============================================
const PLAN_PRICES = {
    pro: {
        monthly: 5.90,
        yearly: 56.90,
        yearlySavings: 20
    },
    premium: {
        monthly: 11.90,
        yearly: 119.90,
        yearlySavings: 16
    },
    enterprise: {
        monthly: 199.90,
        yearly: 1999.90,
        yearlySavings: 16
    }
};

// ============================================
// FUNÇÕES DA BLOCKCHAIN
// ============================================

function isMetaMaskInstalled() {
    return typeof window.ethereum !== 'undefined';
}

async function connectMetaMask() {
    if (!isMetaMaskInstalled()) {
        toast.error('MetaMask não está instalado!');
        window.open('https://metamask.io/download/', '_blank');
        return null;
    }
    
    try {
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        const chainId = await window.ethereum.request({ method: 'eth_chainId' });
        
        if (chainId !== ARBITRUM_CONFIG.chainId) {
            await switchToArbitrum();
        }
        
        return accounts[0];
    } catch (error) {
        console.error('Erro ao conectar MetaMask:', error);
        toast.error('Erro ao conectar MetaMask.');
        return null;
    }
}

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

async function getUSDTBalance(address) {
    try {
        const iface = new ethers.Interface([
            'function balanceOf(address) view returns (uint256)'
        ]);
        
        const balance = await window.ethereum.request({
            method: 'eth_call',
            params: [{
                to: USDT_CONTRACT,
                data: iface.encodeFunctionData('balanceOf', [address])
            }, 'latest']
        });
        
        const balanceBN = ethers.BigNumber.from(balance);
        return parseFloat(ethers.formatUnits(balanceBN, 6));
    } catch (error) {
        console.error('Erro ao obter saldo:', error);
        return 0;
    }
}

async function transferUSDT(to, amount) {
    const iface = new ethers.Interface([
        'function transfer(address to, uint256 amount) returns (bool)'
    ]);
    
    const amountInWei = ethers.parseUnits(amount.toString(), 6);
    
    const transaction = {
        to: USDT_CONTRACT,
        from: window.ethereum.selectedAddress,
        data: iface.encodeFunctionData('transfer', [to, amountInWei])
    };
    
    const txHash = await window.ethereum.request({
        method: 'eth_sendTransaction',
        params: [transaction]
    });
    
    return txHash;
}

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

// ============================================
// MODAL DE PAGAMENTO (COM MENSAL/ANUAL)
// ============================================

async function showCryptoPaymentModal(plan) {
    const planId = plan.id;
    const planName = plan.name;
    const prices = PLAN_PRICES[planId];
    
    if (!prices) {
        toast.error('Preços não encontrados para este plano');
        return;
    }
    
    let selectedBilling = 'monthly';
    let selectedAmount = prices.monthly;
    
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
                
                <div class="billing-options">
                    <div class="billing-option active" data-billing="monthly">
                        <div class="billing-period">Mensal</div>
                        <div class="billing-price">${prices.monthly} USDT</div>
                        <div class="billing-detail">Cobra todo mês</div>
                    </div>
                    <div class="billing-option" data-billing="yearly">
                        <div class="billing-savings">Economize ${prices.yearlySavings}%</div>
                        <div class="billing-period">Anual</div>
                        <div class="billing-price">${prices.yearly} USDT</div>
                        <div class="billing-detail">${(prices.yearly / 12).toFixed(2)} USDT/mês</div>
                    </div>
                </div>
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
                        <p>Plano: <strong>${planName}</strong></p>
                        <p>Período: <strong id="selectedPeriodLabel">Mensal</strong></p>
                        <p>Valor: <strong id="paymentAmount">${selectedAmount} USDT</strong></p>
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
                        <p id="txStatus">Aguardando confirmação...</p>
                    </div>
                </div>
                
                <div class="step" id="step4" style="display: none;">
                    <div class="step-number">✓</div>
                    <div class="step-content">
                        <h4>Pagamento confirmado!</h4>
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
    
    // Evento: trocar entre Mensal/Anual
    document.querySelectorAll('.billing-option').forEach(opt => {
        opt.addEventListener('click', () => {
            document.querySelectorAll('.billing-option').forEach(o => o.classList.remove('active'));
            opt.classList.add('active');
            selectedBilling = opt.getAttribute('data-billing');
            selectedAmount = prices[selectedBilling];
            
            const periodLabel = selectedBilling === 'monthly' ? 'Mensal' : 'Anual';
            document.getElementById('selectedPeriodLabel').innerText = periodLabel;
            document.getElementById('paymentAmount').innerText = `${selectedAmount} USDT`;
        });
    });
    
    let userAddress = null;
    let finalAmount = selectedAmount;
    let finalBilling = selectedBilling;
    
    document.querySelectorAll('.billing-option').forEach(opt => {
        opt.addEventListener('click', () => {
            finalBilling = selectedBilling;
            finalAmount = selectedAmount;
        });
    });
    
    // Conectar carteira
    document.getElementById('connectWalletBtn').onclick = async () => {
        userAddress = await connectMetaMask();
        if (userAddress) {
            document.getElementById('step1').style.display = 'none';
            document.getElementById('step2').style.display = 'flex';
            
            const balance = await getUSDTBalance(userAddress);
            if (balance < finalAmount) {
                toast.error(`Saldo insuficiente! Você tem ${balance.toFixed(2)} USDT.`);
                document.getElementById('confirmPaymentBtn').disabled = true;
            } else {
                document.getElementById('confirmPaymentBtn').disabled = false;
            }
        }
    };
    
    // Confirmar pagamento
    document.getElementById('confirmPaymentBtn').onclick = async () => {
        document.getElementById('step2').style.display = 'none';
        document.getElementById('step3').style.display = 'flex';
        
        try {
            const txHash = await transferUSDT(RECEIVER_WALLET, finalAmount);
            document.getElementById('txStatus').innerHTML = `Transação enviada! Hash: ${txHash.substring(0, 10)}...`;
            
            const confirmed = await waitForTransaction(txHash);
            
            if (confirmed) {
                document.getElementById('step3').style.display = 'none';
                document.getElementById('step4').style.display = 'flex';
                
                localStorage.setItem('nexus_user_plan', planId);
                localStorage.setItem('nexus_user_plan_name', planName);
                localStorage.setItem('nexus_user_billing', finalBilling);
                localStorage.setItem('nexus_user_plan_price', finalAmount);
                localStorage.setItem('nexus_payment_tx', txHash);
                
                toast.success(`✅ Plano ${planName} (${finalBilling === 'monthly' ? 'Mensal' : 'Anual'}) ativado!`);
                
                if (typeof updateSidebarUser === 'function') updateSidebarUser();
                if (typeof initSidebarLocker === 'function') initSidebarLocker();
            } else {
                toast.error('❌ Falha na transação.');
                document.getElementById('step3').style.display = 'none';
                document.getElementById('step2').style.display = 'flex';
            }
        } catch (error) {
            toast.error('Erro ao processar pagamento.');
            document.getElementById('step3').style.display = 'none';
            document.getElementById('step2').style.display = 'flex';
        }
    };
    
    document.getElementById('finishBtn').onclick = () => {
        modal.remove();
        window.location.reload();
    };
}

// CSS do modal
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
        .crypto-modal-close {
            background: none;
            border: none;
            color: #94a3b8;
            font-size: 1.5rem;
            cursor: pointer;
            float: right;
        }
        .plan-name { font-size: 1.5rem; font-weight: 700; text-align: center; margin-bottom: 1rem; }
        .billing-options { display: flex; gap: 1rem; margin: 1rem 0; }
        .billing-option {
            flex: 1;
            padding: 1rem;
            background: rgba(15,23,42,0.6);
            border-radius: 16px;
            cursor: pointer;
            text-align: center;
            border: 1px solid transparent;
        }
        .billing-option.active {
            background: linear-gradient(95deg, #3b82f6, #8b5cf6);
            border-color: #8b5cf6;
        }
        .billing-option.active .billing-price { color: white; }
        .billing-savings {
            background: #22c55e;
            color: white;
            font-size: 0.7rem;
            padding: 2px 8px;
            border-radius: 20px;
            display: inline-block;
            margin-bottom: 8px;
        }
        .billing-period { font-size: 0.8rem; color: #cbd5e6; }
        .billing-price { font-size: 1.3rem; font-weight: 700; color: #f59e0b; }
        .billing-detail { font-size: 0.65rem; color: #8ca3cf; margin-top: 4px; }
        .step { display: flex; gap: 1rem; margin-bottom: 1rem; padding: 1rem; background: rgba(15,23,42,0.6); border-radius: 16px; }
        .step-number { width: 35px; height: 35px; background: #3b82f6; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold; color: white; }
        .step-content { flex: 1; }
        .btn-connect-wallet, .btn-confirm-payment { background: linear-gradient(95deg, #f59e0b, #ef4444); border: none; padding: 0.6rem 1rem; border-radius: 40px; color: white; cursor: pointer; margin-top: 0.5rem; }
        .btn-finish { background: linear-gradient(95deg, #22c55e, #16a34a); border: none; padding: 0.6rem 1rem; border-radius: 40px; color: white; cursor: pointer; width: 100%; margin-top: 1rem; }
        .loading-spinner { width: 30px; height: 30px; border: 3px solid #2d3a5e; border-top-color: #f59e0b; border-radius: 50%; animation: spin 1s linear infinite; margin: 0.5rem 0; }
        @keyframes spin { to { transform: rotate(360deg); } }
        .crypto-info { font-size: 0.75rem; color: #8ca3cf; padding: 0.8rem; background: rgba(245,158,11,0.1); border-radius: 12px; margin-top: 1rem; display: flex; gap: 0.5rem; }
    `;
    document.head.appendChild(style);
}

addCryptoModalStyles();
window.showCryptoPaymentModal = showCryptoPaymentModal;