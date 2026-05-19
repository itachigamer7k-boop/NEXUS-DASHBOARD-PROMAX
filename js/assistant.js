// ============================================
// ASSISTENTE IA - KAIBOT
// ============================================

const ASSISTANT_CONFIG = {
    name: 'Kaibot',
    emojis: {
        happy: '😊',
        excited: '🚀',
        sad: '😔',
        worried: '🤔',
        neutral: '🤖'
    },
    messages: {
        great: [
            '🔥 Desempenho incrível! Continue assim!',
            '🚀 Você está voando! Lucro consistente!',
            '💪 Ótimo trabalho! Sua estratégia está funcionando!',
            '📈 Uau! Que sequência de gains!',
            '🏆 Você está no caminho certo!'
        ],
        good: [
            '✅ Bom trabalho! Mantenha o foco!',
            '📊 Desempenho sólido. Continue evoluindo!',
            '🎯 Tá no caminho certo, mas pode melhorar!',
            '💡 Já pensou em aumentar a posição nos gains?'
        ],
        warning: [
            '⚠️ Cuidado! Os losses estão altos!',
            '📉 Seu drawdown aumentou. Hora de revisar a estratégia!',
            '🤔 Que tal reduzir o risco nos próximos trades?',
            '💡 Reveja seus stops. Proteger o capital é essencial!'
        ],
        bad: [
            '😔 Os losses estão dominando. Vamos analisar?',
            '📉 Desempenho abaixo. Revisar a estratégia pode ajudar!',
            '⚠️ Riscos estão altos. Considere pausar e reavaliar!',
            '💪 Não desanime! Todo trader passa por fases ruins.'
        ],
        recovery: [
            '🎉 Voltando aos eixos! Bom trabalho!',
            '📈 Recuperação sólida! Continue assim!',
            '💪 Mentalidade forte! Isso é trader profissional!'
        ],
        tips: [
            '💡 Dica: Use stop loss em todos os trades',
            '💡 Dica: Não arrisque mais que 2% por trade',
            '💡 Dica: Analise seus losses para aprender',
            '💡 Dica: Mantenha um diário de trades',
            '💡 Dica: Diversifique suas entradas'
        ]
    }
};

let lastAdviceTime = 0;
let adviceCooldown = 30000;

function updateAssistant(trades, initialCapital, currentCapital) {
    const assistant = document.getElementById('assistant');
    if (!assistant) return;
    
    const stats = calculateStats(trades, initialCapital, currentCapital);
    const message = generateMessage(stats);
    const emotion = getEmotion(stats);
    
    updateAssistantUI(assistant, message, emotion, stats);
    
    const now = Date.now();
    if (now - lastAdviceTime > adviceCooldown && trades.length > 3) {
        setTimeout(() => showTip(), 2000);
        lastAdviceTime = now;
    }
}

function calculateStats(trades, initialCapital, currentCapital) {
    if (!trades || trades.length === 0) {
        return { hasTrades: false, performance: 'neutral' };
    }
    
    const totalGain = trades.reduce((sum, t) => sum + t.gain, 0);
    const totalLoss = trades.reduce((sum, t) => sum + t.loss, 0);
    const totalProfit = totalGain - totalLoss;
    const winRate = trades.filter(t => t.gain > t.loss).length / trades.length * 100;
    const roi = initialCapital > 0 ? (totalProfit / initialCapital) * 100 : 0;
    
    let maxDrawdown = 0;
    let peak = initialCapital;
    trades.forEach(trade => {
        if (trade.finalCapital > peak) peak = trade.finalCapital;
        const drawdown = ((peak - trade.finalCapital) / peak) * 100;
        if (drawdown > maxDrawdown) maxDrawdown = drawdown;
    });
    
    let performance = 'neutral';
    if (roi > 10 && winRate > 50) performance = 'great';
    else if (roi > 0 && winRate > 40) performance = 'good';
    else if (maxDrawdown > 15 || roi < -5) performance = 'bad';
    else if (maxDrawdown > 8 || (roi < 0 && roi > -5)) performance = 'warning';
    else if (trades.length > 5 && winRate > 60) performance = 'recovery';
    
    return {
        hasTrades: true,
        performance,
        totalGain,
        totalLoss,
        totalProfit,
        winRate,
        roi,
        maxDrawdown,
        tradesCount: trades.length
    };
}

function generateMessage(stats) {
    if (!stats.hasTrades) {
        return "👋 Olá! Sou seu assistente. Comece registrando seus trades!";
    }
    
    const messages = ASSISTANT_CONFIG.messages;
    const rand = (arr) => arr[Math.floor(Math.random() * arr.length)];
    
    switch (stats.performance) {
        case 'great':
            return `${rand(messages.great)} ROI: +${stats.roi.toFixed(1)}% | Acerto: ${stats.winRate.toFixed(0)}%`;
        case 'good':
            return `${rand(messages.good)} 📊 ROI: ${stats.roi > 0 ? '+' : ''}${stats.roi.toFixed(1)}%`;
        case 'warning':
            return `${rand(messages.warning)} Drawdown: ${stats.maxDrawdown.toFixed(1)}%`;
        case 'bad':
            return `${rand(messages.bad)} 💸 Prejuízo: ${Math.abs(stats.totalProfit).toFixed(2)}`;
        case 'recovery':
            return rand(messages.recovery);
        default:
            return `${rand(messages.good)} 📈 Continue acompanhando!`;
    }
}

function getEmotion(stats) {
    if (!stats.hasTrades) return 'neutral';
    switch (stats.performance) {
        case 'great': return 'excited';
        case 'good': return 'happy';
        case 'warning': return 'worried';
        case 'bad': return 'sad';
        default: return 'neutral';
    }
}

function updateAssistantUI(assistant, message, emotion, stats) {
    const emoji = ASSISTANT_CONFIG.emojis[emotion];
    const name = ASSISTANT_CONFIG.name;
    
    assistant.innerHTML = `
        <div class="assistant-bubble">
            <div class="assistant-avatar">
                <span class="assistant-emoji">${emoji}</span>
            </div>
            <div class="assistant-message">
                <strong>${name}</strong>
                <p>${message}</p>
                <div class="assistant-stats">
                    <span>📊 ${stats.tradesCount || 0} trades</span>
                    <span>📈 ROI: ${stats.roi ? (stats.roi > 0 ? '+' : '') + stats.roi.toFixed(1) : '0'}%</span>
                    <span>🎯 Acerto: ${stats.winRate ? stats.winRate.toFixed(0) : '0'}%</span>
                </div>
            </div>
        </div>
        <button class="assistant-tip-btn" onclick="window.showTip()">💡 Dica</button>
    `;
}

function showTip() {
    const tips = ASSISTANT_CONFIG.messages.tips;
    const randomTip = tips[Math.floor(Math.random() * tips.length)];
    showAssistantToast(randomTip);
}

function showAssistantToast(message) {
    const toast = document.createElement('div');
    toast.className = 'assistant-toast';
    toast.innerHTML = `
        <div class="toast-content">
            <span class="toast-icon">🤖</span>
            <span class="toast-message">${message}</span>
        </div>
    `;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 4000);
}

function initAssistant() {
    const assistantHTML = `
        <div id="assistant" class="assistant">
            <div class="assistant-bubble">
                <div class="assistant-avatar">
                    <span class="assistant-emoji">🤖</span>
                </div>
                <div class="assistant-message">
                    <strong>Kaibot</strong>
                    <p>👋 Olá! Sou seu assistente. Comece registrando seus trades!</p>
                    <div class="assistant-stats">
                        <span>📊 0 trades</span>
                        <span>📈 ROI: 0%</span>
                        <span>🎯 Acerto: 0%</span>
                    </div>
                </div>
            </div>
            <button class="assistant-tip-btn" onclick="window.showTip()">💡 Dica</button>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', assistantHTML);
    addAssistantStyles();
}

function addAssistantStyles() {
    const style = document.createElement('style');
    style.textContent = `
        .assistant {
            position: fixed;
            bottom: 20px;
            right: 20px;
            z-index: 1000;
            max-width: 320px;
            animation: slideIn 0.3s ease;
        }
        
        .assistant-bubble {
            background: linear-gradient(135deg, #1e293b, #0f172a);
            border-radius: 20px;
            padding: 15px;
            margin-bottom: 10px;
            border: 1px solid #3b82f6;
            box-shadow: 0 10px 25px -5px rgba(0,0,0,0.3);
            backdrop-filter: blur(10px);
        }
        
        .assistant-avatar {
            width: 40px;
            height: 40px;
            background: linear-gradient(135deg, #3b82f6, #8b5cf6);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            margin-right: 10px;
            float: left;
        }
        
        .assistant-emoji {
            font-size: 1.5rem;
        }
        
        .assistant-message {
            margin-left: 50px;
        }
        
        .assistant-message strong {
            color: #3b82f6;
            display: block;
            margin-bottom: 5px;
        }
        
        .assistant-message p {
            color: #eef2ff;
            font-size: 0.85rem;
            margin: 0 0 8px 0;
            line-height: 1.4;
        }
        
        .assistant-stats {
            display: flex;
            gap: 10px;
            font-size: 0.7rem;
            color: #8ca3cf;
            margin-top: 8px;
            padding-top: 8px;
            border-top: 1px solid #2d3a5e;
        }
        
        .assistant-tip-btn {
            background: rgba(59, 130, 246, 0.2);
            border: 1px solid #3b82f6;
            padding: 8px 15px;
            border-radius: 40px;
            color: #3b82f6;
            cursor: pointer;
            font-size: 0.75rem;
            transition: all 0.2s;
            width: 100%;
        }
        
        .assistant-tip-btn:hover {
            background: #3b82f6;
            color: white;
        }
        
        .assistant-toast {
            position: fixed;
            bottom: 100px;
            right: 20px;
            background: #1e293b;
            border-left: 3px solid #3b82f6;
            padding: 12px 16px;
            border-radius: 12px;
            z-index: 1001;
            animation: slideIn 0.3s ease;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        }
        
        .assistant-toast .toast-content {
            display: flex;
            align-items: center;
            gap: 10px;
        }
        
        .assistant-toast .toast-icon {
            font-size: 1.2rem;
        }
        
        .assistant-toast .toast-message {
            color: #eef2ff;
            font-size: 0.85rem;
        }
        
        @keyframes slideIn {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        @media (max-width: 768px) {
            .assistant {
                max-width: 280px;
                bottom: 10px;
                right: 10px;
            }
            .assistant-stats {
                flex-wrap: wrap;
            }
        }
    `;
    document.head.appendChild(style);
}

// ============================================
// TORNAR FUNÇÕES GLOBAIS
// ============================================
window.initAssistant = initAssistant;
window.updateAssistant = updateAssistant;
window.showTip = showTip;