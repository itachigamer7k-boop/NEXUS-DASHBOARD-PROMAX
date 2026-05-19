// ============================================
// CALCULADORA DE RISCO
// ============================================

function updateRiskCalculator() {
    const capital = parseFloat(document.getElementById('riskCapital')?.value) || window.currentCapital || 0;
    const riskPercent = parseFloat(document.getElementById('riskPercent')?.value) || 1;
    const stopLossPoints = parseFloat(document.getElementById('stopLossPoints')?.value) || 10;
    const entryPrice = parseFloat(document.getElementById('entryPrice')?.value) || 0;
    
    const riskAmount = capital * (riskPercent / 100);
    const positionSize = riskAmount / stopLossPoints;
    const stopLossPrice = entryPrice - stopLossPoints;
    
    document.getElementById('riskAmountResult').innerHTML = `R$ ${riskAmount.toFixed(2)}`;
    document.getElementById('positionSizeResult').innerHTML = positionSize.toFixed(2);
    document.getElementById('stopLossResult').innerHTML = stopLossPrice.toFixed(2);
}

function setupRiskCalculator() {
    const inputs = ['riskCapital', 'riskPercent', 'stopLossPoints', 'entryPrice'];
    inputs.forEach(id => {
        const input = document.getElementById(id);
        if (input) input.addEventListener('input', updateRiskCalculator);
    });
    updateRiskCalculator();
}

window.setupRiskCalculator = setupRiskCalculator;