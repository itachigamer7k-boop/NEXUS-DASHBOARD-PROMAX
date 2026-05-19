// ============================================
// TRADE JOURNAL
// ============================================

let journalEntries = [];

function loadJournal() {
    const saved = localStorage.getItem('nexus_journal');
    if (saved) journalEntries = JSON.parse(saved);
    renderJournal();
}

function saveJournal() {
    localStorage.setItem('nexus_journal', JSON.stringify(journalEntries));
    renderJournal();
}

function addJournalEntry() {
    const note = document.getElementById('journalNote').value;
    const emotion = document.getElementById('journalEmotion').value;
    const lesson = document.getElementById('journalLesson').value;
    
    if (!note) return;
    
    journalEntries.unshift({
        id: Date.now(),
        date: new Date().toISOString(),
        note, emotion, lesson
    });
    
    saveJournal();
    document.getElementById('journalNote').value = '';
    document.getElementById('journalEmotion').value = '';
    document.getElementById('journalLesson').value = '';
}

function deleteJournalEntry(id) {
    journalEntries = journalEntries.filter(e => e.id !== id);
    saveJournal();
}

function renderJournal() {
    const container = document.getElementById('journalList');
    if (!container) return;
    
    if (journalEntries.length === 0) {
        container.innerHTML = '<div class="empty-message">Nenhum registro no diário</div>';
        return;
    }
    
    container.innerHTML = journalEntries.map(entry => `
        <div class="journal-card">
            <div class="journal-header">
                <span class="journal-date">${new Date(entry.date).toLocaleString()}</span>
                <button class="journal-delete" onclick="deleteJournalEntry(${entry.id})"><i class="fas fa-trash"></i></button>
            </div>
            <div class="journal-note">📝 ${entry.note}</div>
            ${entry.emotion ? `<div class="journal-emotion">😊 ${entry.emotion}</div>` : ''}
            ${entry.lesson ? `<div class="journal-lesson">💡 ${entry.lesson}</div>` : ''}
        </div>
    `).join('');
}

window.loadJournal = loadJournal;
window.addJournalEntry = addJournalEntry;
window.deleteJournalEntry = deleteJournalEntry;