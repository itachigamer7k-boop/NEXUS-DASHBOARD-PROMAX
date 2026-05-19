// ============================================
// PERFORMANCE POR ATIVO
// ============================================

function updatePerformance() {
    const trades = window.trades || [];
    const performanceByAsset = {};
    
    trades.forEach(trade => {
        const asset = trade.asset || 'Geral';
        if (!performanceByAsset[asset]) {
            performanceByAsset[asset] = { gain: 0, loss: 0, trades: 0, wins: 0 };
        }
        performanceByAsset[asset].gain += trade.gain;
        performanceByAsset[asset].loss += trade.loss;
        performanceByAsset[asset].trades++;
        if (trade.gain > trade.loss) performanceByAsset[asset].wins++;
    });
    
    const container = document.getElementById('performanceList');
    if (!container) return;
    
    if (Object.keys(performanceByAsset).length === 0) {
        container.innerHTML = '<div class="empty-message">Nenhum trade registrado</div>';
        return;
    }
    
    container.innerHTML = Object.entries(performanceByAsset).map(([asset, data]) => {
        const net = data.gain - data.loss;
        const winRate = (data.wins / data.trades) * 100;
        return `
            <div class="performance-card">
                <div class="performance-header">
                    <strong>${asset}</strong>
                    <span class="${net >= 0 ? 'positive' : 'negative'}">R$ ${net.toFixed(2)}</span>
                </div>
                <div class="performance-details">
                    <span>📊 ${data.trades} trades</span>
                    <span>✅ ${winRate.toFixed(1)}% acerto</span>
                    <span>📈 R$ ${data.gain.toFixed(2)}</span>
                    <span>📉 R$ ${data.loss.toFixed(2)}</span>
                </div>
            </div>
        `;
    }).join('');
}

window.updatePerformance = updatePerformance;