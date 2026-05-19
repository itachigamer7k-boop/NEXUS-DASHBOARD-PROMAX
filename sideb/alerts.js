// ============================================
// SISTEMA DE ALERTAS
// ============================================

let alerts = [];

function loadAlerts() {
    const saved = localStorage.getItem('nexus_alerts');
    if (saved) alerts = JSON.parse(saved);
    renderAlerts();
}

function saveAlerts() {
    localStorage.setItem('nexus_alerts', JSON.stringify(alerts));
    renderAlerts();
}

function addAlert() {
    const price = parseFloat(document.getElementById('alertPrice').value);
    const asset = document.getElementById('alertAsset').value;
    
    if (isNaN(price)) return;
    
    alerts.push({
        id: Date.now(),
        asset,
        price,
        active: true,
        createdAt: new Date().toISOString()
    });
    
    saveAlerts();
    document.getElementById('alertPrice').value = '';
}

function toggleAlert(id) {
    const alert = alerts.find(a => a.id === id);
    if (alert) alert.active = !alert.active;
    saveAlerts();
}

function deleteAlert(id) {
    alerts = alerts.filter(a => a.id !== id);
    saveAlerts();
}

function checkAlerts(currentPrice, asset) {
    alerts.forEach(alert => {
        if (alert.active && alert.asset === asset) {
            if (currentPrice >= alert.price) {
                toast.warning(`🔔 Alerta! ${asset} atingiu R$ ${currentPrice}`);
                alert.active = false;
                saveAlerts();
            }
        }
    });
}

function renderAlerts() {
    const container = document.getElementById('alertsList');
    if (!container) return;
    
    if (alerts.length === 0) {
        container.innerHTML = '<div class="empty-message">Nenhum alerta configurado</div>';
        return;
    }
    
    container.innerHTML = alerts.map(alert => `
        <div class="alert-card ${alert.active ? 'active' : 'inactive'}">
            <div class="alert-info">
                <strong>${alert.asset}</strong>
                <span>R$ ${alert.price}</span>
            </div>
            <div class="alert-actions">
                <button class="alert-toggle" onclick="toggleAlert(${alert.id})">
                    ${alert.active ? '<i class="fas fa-bell"></i>' : '<i class="fas fa-bell-slash"></i>'}
                </button>
                <button class="alert-delete" onclick="deleteAlert(${alert.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `).join('');
}

window.loadAlerts = loadAlerts;
window.addAlert = addAlert;
window.toggleAlert = toggleAlert;
window.deleteAlert = deleteAlert;