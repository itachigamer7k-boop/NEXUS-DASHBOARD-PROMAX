// ============================================
// TRADES SUMMARY
// ============================================

function updateTradesSummary() {

    // Verifica se existe trades
    if (!window.trades || typeof window.trades !== 'function') {
        console.error('❌ trades() não encontrado');
        return;
    }

    const tradesList = window.trades();

    // Total de trades
    const totalTrades = tradesList.length;

    // Soma gains
    const totalGain = tradesList.reduce((sum, trade) => {
        return sum + (trade.gain || 0);
    }, 0);

    // Soma losses
    const totalLoss = tradesList.reduce((sum, trade) => {
        return sum + (trade.loss || 0);
    }, 0);

    // Lucro líquido
    const netProfit = totalGain - totalLoss;

    // Atualiza HTML
    const totalTradesElement = document.getElementById('fullTradesTotal');
    const totalGainElement = document.getElementById('fullTradesGain');
    const totalLossElement = document.getElementById('fullTradesLoss');
    const netElement = document.getElementById('fullTradesNet');

    if (totalTradesElement) {
        totalTradesElement.innerHTML = totalTrades;
    }

    if (totalGainElement) {
        totalGainElement.innerHTML = formatMoney(totalGain);
    }

    if (totalLossElement) {
        totalLossElement.innerHTML = formatMoney(totalLoss);
    }

    if (netElement) {

        netElement.innerHTML = formatMoney(netProfit);

        // Cor positiva ou negativa
        netElement.classList.remove('positive', 'negative');

        if (netProfit >= 0) {
            netElement.classList.add('positive');
        } else {
            netElement.classList.add('negative');
        }
    }

    console.log('✅ Trades Summary atualizado');
}

// Exporta global
window.updateTradesSummary = updateTradesSummary;