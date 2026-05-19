// Efeito de criptomoedas caindo
(function() {
    // Adicionar estilos para o efeito
    const style = document.createElement('style');
    style.textContent = `
        .crypto-falling {
            position: fixed;
            top: -50px;
            color: #f7931a;
            font-size: 1.5em;
            user-select: none;
            pointer-events: none;
            text-shadow: 0 0 8px currentColor;
            z-index: 9999;
            animation: cryptoFall linear forwards;
        }
        
        .crypto-falling.eth {
            color: #627eea;
        }
        
        @keyframes cryptoFall {
            to {
                transform: translateY(110vh) rotate(360deg);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
    
    function createCrypto() {
        const icon = document.createElement("div");
        const isBitcoin = Math.random() > 0.5;
        
        icon.className = `crypto-falling ${isBitcoin ? '' : 'eth'}`;
        icon.innerHTML = isBitcoin ? '<i class="fab fa-bitcoin"></i>' : '<i class="fab fa-ethereum"></i>';
        
        icon.style.left = Math.random() * window.innerWidth + "px";
        icon.style.fontSize = (Math.random() * 25 + 15) + "px";
        icon.style.opacity = Math.random() * 0.6 + 0.4;
        icon.style.animationDuration = Math.random() * 10 + 8 + "s";
        
        document.body.appendChild(icon);
        
        // Remover após a animação
        setTimeout(() => {
            if (icon.parentNode) {
                icon.parentNode.removeChild(icon);
            }
        }, 18000);
    }
    
    // Inicializar com algumas criptomoedas
    for (let i = 0; i < 30; i++) {
        setTimeout(createCrypto, i * 400);
    }
    
    // Continuar criando periodicamente
    setInterval(createCrypto, 800);
    
    console.log('💰 Efeito de criptomoedas ativado!');
})();