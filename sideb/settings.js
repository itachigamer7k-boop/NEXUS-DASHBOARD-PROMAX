function loadSettings() {
    const currency = localStorage.getItem('currency') || 'BRL';
    const theme = localStorage.getItem('theme') || 'dark';
    const numberFormat = localStorage.getItem('numberFormat') || 'br';
    const notifications = localStorage.getItem('notificationsEnabled') === 'true';
    
    document.getElementById('currencySelect').value = currency;
    document.getElementById('themeSelect').value = theme;
    document.getElementById('numberFormatSelect').value = numberFormat;
    document.getElementById('notificationsEnabled').checked = notifications;
}

function saveSettings() {
    const currency = document.getElementById('currencySelect').value;
    const theme = document.getElementById('themeSelect').value;
    const numberFormat = document.getElementById('numberFormatSelect').value;
    const notifications = document.getElementById('notificationsEnabled').checked;
    
    localStorage.setItem('currency', currency);
    localStorage.setItem('theme', theme);
    localStorage.setItem('numberFormat', numberFormat);
    localStorage.setItem('notificationsEnabled', notifications);
    
    if (theme === 'light') document.body.classList.add('light-theme');
    else document.body.classList.remove('light-theme');
    
    toast.success('Configurações salvas!');
}

function setupSettings() {
    loadSettings();
    document.getElementById('saveSettingsBtn')?.addEventListener('click', saveSettings);
}

window.loadSettings = loadSettings;