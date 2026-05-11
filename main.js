/**
 * MNF - My News Feed
 */

// Uygulama Durumu (State)
const state = {
    user: JSON.parse(localStorage.getItem('rss_user')) || null,
    categories: [],
    selectedCategoryId: null,
    selectedSources: new Set(),
    favorites: JSON.parse(localStorage.getItem('rss_favorites')) || [],
    readItems: JSON.parse(localStorage.getItem('rss_read_items')) || [],
    news: [],
    authMode: 'login'
};

// Element Seçiciler
const elements = {
    categoryTree: document.getElementById('categoryTree'),
    newsFeed: document.getElementById('newsFeed'),
    currentCategoryTitle: document.getElementById('currentCategoryTitle'),
    sourceSelectionSection: document.getElementById('sourceSelectionSection'),
    sourceList: document.getElementById('sourceList'),
    savePreferencesBtn: document.getElementById('savePreferencesBtn'),
    favoritesBtn: document.getElementById('favoritesBtn'),
    
    // Auth Elements
    authButtons: document.getElementById('authButtons'),
    userProfile: document.getElementById('userProfile'),
    userNameDisplay: document.getElementById('userNameDisplay'),
    loginBtn: document.getElementById('loginBtn'),
    registerBtn: document.getElementById('registerBtn'),
    logoutBtn: document.getElementById('logoutBtn'),
    
    // Modal Elements
    authModal: document.getElementById('authModal'),
    modalTitle: document.getElementById('modalTitle'),
    authForm: document.getElementById('authForm'),
    authSubmitBtn: document.getElementById('authSubmitBtn'),
    modalToggleLink: document.getElementById('modalToggleLink'),
    modalToggleText: document.getElementById('modalToggleText'),
    closeModalBtn: document.querySelector('.close-modal'),
    
    // Other
    addCategoryBtn: document.getElementById('addCategoryBtn'),
    refreshBtn: document.getElementById('refreshBtn')
};

// Başlatma
async function init() {
    console.log('MNF (My News Feed) Başlatıldı');
    updateAuthUI();
    setupEventListeners();
    
    try {
        const response = await fetch('/data/feeds.json');
        state.categories = await response.json();
        renderCategories(state.categories);
        
        // İlk açılışta GÜNDEM kategorisini seç (demo için)
        if (state.categories.length > 0) {
            selectCategory(state.categories[0]);
        }
    } catch (err) {
        console.error('Veri yükleme hatası:', err);
        elements.categoryTree.innerHTML = '<div class="error">Veriler yüklenemedi.</div>';
    }
}

// --- AUTH & PERSISTENCE ---

function updateAuthUI() {
    if (state.user) {
        elements.authButtons.style.display = 'none';
        elements.userProfile.style.display = 'flex';
        elements.userNameDisplay.textContent = state.user.email.split('@')[0];
        elements.savePreferencesBtn.style.display = 'block';
    } else {
        elements.authButtons.style.display = 'flex';
        elements.userProfile.style.display = 'none';
        elements.savePreferencesBtn.style.display = 'none';
    }
}

function saveToStorage() {
    localStorage.setItem('rss_favorites', JSON.stringify(state.favorites));
    localStorage.setItem('rss_read_items', JSON.stringify(state.readItems));
}

function saveUserPreferences() {
    if (!state.user) return;
    const users = JSON.parse(localStorage.getItem('rss_users_db')) || [];
    const userIndex = users.findIndex(u => u.email === state.user.email);
    if (userIndex !== -1) {
        if (!users[userIndex].preferences) users[userIndex].preferences = {};
        if (state.selectedCategoryId) {
            users[userIndex].preferences[state.selectedCategoryId] = Array.from(state.selectedSources);
        }
        localStorage.setItem('rss_users_db', JSON.stringify(users));
        state.user = users[userIndex];
        localStorage.setItem('rss_user', JSON.stringify(state.user));
        alert('Tercihleriniz başarıyla kaydedildi!');
    }
}

function loadUserPreferences() {
    if (state.user && state.user.preferences && state.selectedCategoryId) {
        const savedSources = state.user.preferences[state.selectedCategoryId];
        if (savedSources) {
            state.selectedSources = new Set(savedSources);
            return true;
        }
    }
    return false;
}

// --- UI & RENDER MANTIĞI ---

function renderCategories(categories) {
    elements.categoryTree.innerHTML = '';
    categories.forEach(category => {
        const div = document.createElement('div');
        div.className = 'category-item';
        div.textContent = category.name;
        div.dataset.id = category.id;
        div.addEventListener('click', () => selectCategory(category));
        elements.categoryTree.appendChild(div);
    });
}

function selectCategory(category) {
    document.querySelectorAll('.category-item').forEach(el => el.classList.remove('active'));
    const activeEl = Array.from(document.querySelectorAll('.category-item')).find(el => el.dataset.id === category.id);
    if (activeEl) activeEl.classList.add('active');
    elements.favoritesBtn.classList.remove('active');

    state.selectedCategoryId = category.id;
    elements.currentCategoryTitle.textContent = category.name;
    
    // Tercihleri yükle veya varsayılanları seç
    const loaded = loadUserPreferences();
    if (!loaded) {
        state.selectedSources.clear();
        category.feeds.slice(0, 3).forEach(f => state.selectedSources.add(f.url));
    }
    
    renderSourceList(category.feeds);
    elements.sourceSelectionSection.style.display = 'block';
    updateNews();
}

function renderSourceList(feeds) {
    elements.sourceList.innerHTML = '';
    feeds.forEach(feed => {
        const label = document.createElement('label');
        label.className = 'source-item';
        const isChecked = state.selectedSources.has(feed.url);
        label.innerHTML = `<input type="checkbox" value="${feed.url}" ${isChecked ? 'checked' : ''}><span>${feed.name}</span>`;
        const checkbox = label.querySelector('input');
        checkbox.addEventListener('change', (e) => {
            if (e.target.checked) state.selectedSources.add(feed.url);
            else state.selectedSources.delete(feed.url);
            updateNews();
        });
        elements.sourceList.appendChild(label);
    });
}

async function updateNews() {
    if (state.selectedSources.size === 0) {
        elements.newsFeed.innerHTML = '<div class="empty-state">Lütfen en az bir haber kaynağı seçin.</div>';
        return;
    }

    elements.newsFeed.innerHTML = '<div class="loader">Haberler getiriliyor...</div>';
    const allNews = [];
    const sourceArray = Array.from(state.selectedSources).slice(0, 3);
    
    const promises = sourceArray.map(async (url) => {
        try {
            const response = await fetch(`https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(url)}`);
            const data = await response.json();
            if (data.status === 'ok') {
                return data.items.map(item => ({
                    id: item.guid || item.link,
                    title: item.title,
                    summary: item.description.replace(/<[^>]*>?/gm, '').substring(0, 150) + '...',
                    source: data.feed.title,
                    date: new Date(item.pubDate).toLocaleDateString('tr-TR'),
                    link: item.link,
                    image: item.thumbnail || item.enclosure?.link || (item.description.match(/src="([^"]+)"/)?.[1]) || null
                }));
            }
        } catch (err) { console.warn(`Hata: ${url}`); }
        return [];
    });

    const results = await Promise.all(promises);
    results.forEach(res => allNews.push(...res));
    allNews.sort((a, b) => new Date(b.date) - new Date(a.date));
    renderNews(allNews);
}

function renderNews(news) {
    if (news.length === 0) {
        elements.newsFeed.innerHTML = '<div class="empty-state">Haber bulunamadı.</div>';
        return;
    }
    
    elements.newsFeed.innerHTML = '';
    news.forEach(item => {
        const isRead = state.readItems.includes(item.id);
        const isFav = state.favorites.some(f => f.id === item.id);
        
        const card = document.createElement('article');
        card.className = `news-card ${isRead ? 'read' : ''}`;
        card.innerHTML = `
            ${item.image ? `<img src="${item.image}" class="news-card-image" alt="${item.title}" onerror="this.style.display='none'">` : ''}
            <div class="news-card-content">
                <h3><a href="${item.link}" target="_blank" class="news-link">${item.title}</a></h3>
                <p>${item.summary}</p>
                <div class="news-footer">
                    <div class="news-meta">
                        <span>${item.source}</span> • <span>${item.date}</span>
                    </div>
                    <div class="news-actions">
                        <button class="btn-favorite ${isFav ? 'active' : ''}" title="Favorilere Ekle">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="${isFav ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2">
                                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                            </svg>
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        card.querySelector('.news-link').addEventListener('click', () => {
            if (!state.readItems.includes(item.id)) {
                state.readItems.push(item.id);
                card.classList.add('read');
                saveToStorage();
            }
        });

        card.querySelector('.btn-favorite').addEventListener('click', (e) => {
            e.preventDefault();
            const idx = state.favorites.findIndex(f => f.id === item.id);
            const btn = e.currentTarget;
            if (idx === -1) {
                state.favorites.push(item);
                btn.classList.add('active');
                btn.querySelector('svg').setAttribute('fill', 'currentColor');
            } else {
                state.favorites.splice(idx, 1);
                btn.classList.remove('active');
                btn.querySelector('svg').setAttribute('fill', 'none');
            }
            saveToStorage();
        });
        
        elements.newsFeed.appendChild(card);
    });
}

function showFavorites() {
    document.querySelectorAll('.category-item').forEach(el => el.classList.remove('active'));
    elements.favoritesBtn.classList.add('active');
    elements.currentCategoryTitle.textContent = 'Favorilerim';
    elements.sourceSelectionSection.style.display = 'none';
    renderNews(state.favorites);
}

// --- AUTH MANTIĞI ---

function toggleAuthModal(mode = 'login') {
    state.authMode = mode;
    elements.modalTitle.textContent = mode === 'login' ? 'Giriş Yap' : 'Kayıt Ol';
    elements.authSubmitBtn.textContent = mode === 'login' ? 'Giriş Yap' : 'Kayıt Ol';
    elements.modalToggleText.textContent = mode === 'login' ? 'Hesabınız yok mu?' : 'Zaten hesabınız var mı?';
    elements.modalToggleLink.textContent = mode === 'login' ? 'Kayıt Ol' : 'Giriş Yap';
    elements.authModal.classList.add('active');
    elements.authForm.reset();
}

function handleAuthSubmit(e) {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    if (state.authMode === 'register') {
        const users = JSON.parse(localStorage.getItem('rss_users_db')) || [];
        if (users.find(u => u.email === email)) return alert('E-posta zaten kayıtlı!');
        users.push({ email, password, preferences: {} });
        localStorage.setItem('rss_users_db', JSON.stringify(users));
        alert('Kayıt başarılı!');
        toggleAuthModal('login');
    } else {
        const users = JSON.parse(localStorage.getItem('rss_users_db')) || [];
        const user = users.find(u => u.email === email && u.password === password);
        if (user) {
            state.user = user;
            localStorage.setItem('rss_user', JSON.stringify(user));
            updateAuthUI();
            elements.authModal.classList.remove('active');
            if (state.selectedCategoryId) selectCategory(state.categories.find(c => c.id === state.selectedCategoryId));
        } else alert('Hatalı bilgiler!');
    }
}

// --- EVENT LISTENERS ---

function setupEventListeners() {
    elements.loginBtn.addEventListener('click', () => toggleAuthModal('login'));
    elements.registerBtn.addEventListener('click', () => toggleAuthModal('register'));
    elements.logoutBtn.addEventListener('click', () => {
        state.user = null;
        localStorage.removeItem('rss_user');
        updateAuthUI();
        renderNews([]);
        elements.sourceSelectionSection.style.display = 'none';
        document.querySelectorAll('.category-item').forEach(el => el.classList.remove('active'));
    });
    
    elements.favoritesBtn.addEventListener('click', showFavorites);
    elements.authForm.addEventListener('submit', handleAuthSubmit);
    elements.savePreferencesBtn.addEventListener('click', saveUserPreferences);
    elements.refreshBtn.addEventListener('click', updateNews);
    elements.closeModalBtn.addEventListener('click', () => elements.authModal.classList.remove('active'));
    
    elements.modalToggleLink.addEventListener('click', (e) => {
        e.preventDefault();
        toggleAuthModal(state.authMode === 'login' ? 'register' : 'login');
    });

    window.addEventListener('click', (e) => {
        if (e.target === elements.authModal) elements.authModal.classList.remove('active');
    });
}

document.addEventListener('DOMContentLoaded', init);
