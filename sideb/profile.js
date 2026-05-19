function loadProfileData() {
    const email = localStorage.getItem('nexus_trader_user') || 'usuario@email.com';
    const name = email.split('@')[0];
    const plan = localStorage.getItem('nexus_user_plan') || 'free';
    const planNames = { free: 'Gratuito', pro: 'Pro', premium: 'Premium' };
    
    document.getElementById('profileName').value = name;
    document.getElementById('profileEmail').value = email;
    document.getElementById('profilePlan').value = planNames[plan] || 'Gratuito';
    document.getElementById('profileMemberSince').value = new Date().toLocaleDateString('pt-BR');
    
    const savedAvatar = localStorage.getItem(`avatar_${email}`);
    const profileAvatarLetter = document.getElementById('profileAvatarLetter');
    const profileAvatarImage = document.getElementById('profileAvatarImage');
    if (savedAvatar && savedAvatar.startsWith('data:image')) {
        profileAvatarImage.src = savedAvatar;
        profileAvatarImage.style.display = 'block';
        profileAvatarLetter.style.display = 'none';
    } else {
        profileAvatarLetter.textContent = name.charAt(0).toUpperCase();
        profileAvatarLetter.style.display = 'flex';
        profileAvatarImage.style.display = 'none';
    }
}

function saveProfile() {
    const newName = document.getElementById('profileName').value;
    toast.success(`Perfil atualizado! Nome: ${newName}`);
}

function setupProfile() {
    document.getElementById('saveProfileBtn')?.addEventListener('click', saveProfile);
    document.getElementById('changeProfileAvatar')?.addEventListener('click', () => {
        if (window.changeUserAvatar) window.changeUserAvatar();
    });
}

window.loadProfileData = loadProfileData;