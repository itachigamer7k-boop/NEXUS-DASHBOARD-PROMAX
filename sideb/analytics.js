function updateAnalytics() {

    const trades = window.dashboardState?.trades || [];
    const initialCapital = window.dashboardState?.initialCapital || 0;
    const currentCapital = window.dashboardState?.currentCapital || 0;

    if (!Array.isArray(trades)) {
        console.error('❌ trades não é um array');
        return;
    }

    const totalGain = trades.reduce((sum, t) => sum + t.gain, 0);
    const totalLoss = trades.reduce((sum, t) => sum + t.loss, 0);

    const totalProfit = currentCapital - initialCapital;

    // ROI TOTAL
    const roi = initialCapital > 0
        ? ((currentCapital - initialCapital) / initialCapital) * 100
        : 0;

    // DRAWNDOWN
    let maxDrawdown = 0;
    let peak = initialCapital;

    trades.forEach(trade => {

        if (trade.finalCapital > peak) {
            peak = trade.finalCapital;
        }

        const drawdown =
            peak > 0
                ? ((peak - trade.finalCapital) / peak) * 100
                : 0;

        if (drawdown > maxDrawdown) {
            maxDrawdown = drawdown;
        }
    });

    // WIN RATE
    const winningTrades =
        trades.filter(t => t.gain > t.loss).length;

    const winRate =
        trades.length > 0
            ? (winningTrades / trades.length) * 100
            : 0;

    // MAIOR GAIN
    const maxGain =
        trades.length > 0
            ? Math.max(...trades.map(t => t.gain))
            : 0;

    // MAIOR LOSS
    const maxLoss =
        trades.length > 0
            ? Math.max(...trades.map(t => t.loss))
            : 0;

    // TRADE MÉDIO
    const avgTrade =
        trades.length > 0
            ? totalProfit / trades.length
            : 0;

    // ROI
    const roiElement =
        document.getElementById('roiValue');

    if (roiElement) {

        roiElement.innerHTML =
            `${roi >= 0 ? '+' : ''}${roi.toFixed(2)}%`;

        roiElement.className =
            `analytics-value ${roi >= 0 ? 'roi-positive' : 'roi-negative'}`;
    }

    // DRAWDOWN
    const drawdownElement =
        document.getElementById('drawdownValue');

    if (drawdownElement) {

        drawdownElement.innerHTML =
            `-${maxDrawdown.toFixed(2)}%`;

        drawdownElement.className =
            'analytics-value drawdown-value';
    }

    // WIN RATE
    const winRateElement =
        document.getElementById('winRateValue');

    if (winRateElement) {

        winRateElement.innerHTML =
            `${winRate.toFixed(1)}%`;

        winRateElement.className =
            'analytics-value winrate-value';
    }

    // MAIOR GAIN
    const maxGainElement =
        document.getElementById('maxGainValue');

    if (maxGainElement) {

        maxGainElement.innerHTML =
            window.formatMoney(maxGain);

        maxGainElement.className =
            'analytics-value maxgain-value';
    }

    // MAIOR LOSS
    const maxLossElement =
        document.getElementById('maxLossValue');

    if (maxLossElement) {

        maxLossElement.innerHTML =
            window.formatMoney(maxLoss);

        maxLossElement.className =
            'analytics-value maxloss-value';
    }

    // TRADE MÉDIO
    const avgTradeElement =
        document.getElementById('avgTradeValue');

    if (avgTradeElement) {

        avgTradeElement.innerHTML =
            window.formatMoney(avgTrade);

        avgTradeElement.className =
            'analytics-value avgtrade-value';
    }
}