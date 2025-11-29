// Инициализация карты
let map = L.map('map').setView([55.7558, 37.6173], 3); // Центр на Москве

// Добавление слоя карты
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors'
}).addTo(map);

// Массив для хранения мест
let places = JSON.parse(localStorage.getItem('travelPlaces')) || [];

// Переменные для текущего состояния
let currentPhoto = null;
let tempMarker = null;

// Элементы DOM
const placeNameInput = document.getElementById('place-name');
const placeDescriptionInput = document.getElementById('place-description');
const visitDateInput = document.getElementById('visit-date');
const placeCategorySelect = document.getElementById('place-category');
const photoUploadInput = document.getElementById('photo-upload');
const photoPreview = document.getElementById('photo-preview');
const addMarkerBtn = document.getElementById('add-marker-btn');
const searchPlacesInput = document.getElementById('search-places');
const placesContainer = document.getElementById('places-container');
const placeModal = document.getElementById('place-modal');
const modalContent = document.getElementById('modal-content');
const closeBtn = document.querySelector('.close-btn');

// Установка сегодняшней даты по умолчанию
visitDateInput.valueAsDate = new Date();

// Инициализация приложения
function initApp() {
    renderPlacesList();
    renderMapMarkers();
    setupEventListeners();
}

// Настройка обработчиков событий
function setupEventListeners() {
    // Загрузка фото
    photoUploadInput.addEventListener('change', handlePhotoUpload);
    
    // Добавление маркера
    addMarkerBtn.addEventListener('click', startAddMarkerMode);
    
    // Поиск мест
    searchPlacesInput.addEventListener('input', filterPlaces);
    
    // Закрытие модального окна
    closeBtn.addEventListener('click', () => {
        placeModal.style.display = 'none';
    });
    
    // Закрытие модального окна при клике вне его
    window.addEventListener('click', (e) => {
        if (e.target === placeModal) {
            placeModal.style.display = 'none';
        }
    });
    
    // Обработка кликов по карте
    map.on('click', handleMapClick);
}

// Обработка загрузки фото
function handlePhotoUpload(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(event) {
            currentPhoto = event.target.result;
            photoPreview.innerHTML = `<img src="${currentPhoto}" alt="Предпросмотр">`;
        };
        reader.readAsDataURL(file);
    }
}

// Режим добавления маркера
function startAddMarkerMode() {
    const name = placeNameInput.value.trim();
    const description = placeDescriptionInput.value.trim();
    const date = visitDateInput.value;
    const category = placeCategorySelect.value;
    
    if (!name) {
        alert('Пожалуйста, введите название места');
        return;
    }
    
    if (!date) {
        alert('Пожалуйста, укажите дату посещения');
        return;
    }
    
    // Активируем режим добавления маркера
    map.getContainer().style.cursor = 'crosshair';
    addMarkerBtn.textContent = 'Кликните на карту для размещения';
    addMarkerBtn.disabled = true;
    
    // Убираем временный маркер если был
    if (tempMarker) {
        map.removeLayer(tempMarker);
    }
}

// Обработка клика по карте
function handleMapClick(e) {
    if (addMarkerBtn.disabled) {
        addPlace(e.latlng);
        // Возвращаем обычный курсор
        map.getContainer().style.cursor = '';
        addMarkerBtn.textContent = 'Добавить на карту';
        addMarkerBtn.disabled = false;
    }
}

// Добавление нового места
function addPlace(latlng) {
    const newPlace = {
        id: Date.now(),
        name: placeNameInput.value.trim(),
        description: placeDescriptionInput.value.trim(),
        date: visitDateInput.value,
        category: placeCategorySelect.value,
        lat: latlng.lat,
        lng: latlng.lng,
        photo: currentPhoto
    };
    
    places.push(newPlace);
    savePlaces();
    renderPlacesList();
    addMarkerToMap(newPlace);
    resetForm();
}

// Сброс формы
function resetForm() {
    placeNameInput.value = '';
    placeDescriptionInput.value = '';
    visitDateInput.valueAsDate = new Date();
    placeCategorySelect.value = 'city';
    photoPreview.innerHTML = '';
    currentPhoto = null;
    photoUploadInput.value = '';
}

// Сохранение мест в localStorage
function savePlaces() {
    localStorage.setItem('travelPlaces', JSON.stringify(places));
}

// Отображение списка мест
function renderPlacesList() {
    placesContainer.innerHTML = '';
    
    if (places.length === 0) {
        placesContainer.innerHTML = '<p style="text-align: center; color: #6c757d; padding: 2rem;">Пока нет добавленных мест</p>';
        return;
    }
    
    places.forEach(place => {
        const placeElement = document.createElement('div');
        placeElement.className = 'place-item';
        placeElement.innerHTML = `
            <div class="place-header">
                <div class="place-name">${place.name}</div>
                <div class="place-category">${getCategoryName(place.category)}</div>
            </div>
            <div class="place-date">${formatDate(place.date)}</div>
            <div class="place-description">${place.description || 'Нет описания'}</div>
        `;
        
        placeElement.addEventListener('click', () => {
            showPlaceDetails(place);
        });
        
        placesContainer.appendChild(placeElement);
    });
}

// Фильтрация мест
function filterPlaces() {
    const searchTerm = searchPlacesInput.value.toLowerCase();
    const placeItems = document.querySelectorAll('.place-item');
    
    placeItems.forEach(item => {
        const name = item.querySelector('.place-name').textContent.toLowerCase();
        const description = item.querySelector('.place-description').textContent.toLowerCase();
        
        if (name.includes(searchTerm) || description.includes(searchTerm)) {
            item.style.display = 'block';
        } else {
            item.style.display = 'none';
        }
    });
}

// Отображение маркеров на карте
function renderMapMarkers() {
    places.forEach(place => {
        addMarkerToMap(place);
    });
}

// Добавление маркера на карту
function addMarkerToMap(place) {
    const marker = L.marker([place.lat, place.lng]).addTo(map);
    
    marker.bindPopup(`
        <div class="popup-content">
            ${place.photo ? `<img src="${place.photo}" alt="${place.name}">` : ''}
            <div class="popup-title">${place.name}</div>
            <div class="popup-date">${formatDate(place.date)}</div>
            <div class="popup-description">${place.description || 'Нет описания'}</div>
        </div>
    `);
    
    marker.place = place;
    marker.on('click', function() {
        showPlaceDetails(place);
    });
}

// Показать детали места в модальном окне
function showPlaceDetails(place) {
    modalContent.innerHTML = `
        ${place.photo ? `<img src="${place.photo}" alt="${place.name}" style="width: 100%; border-radius: 8px; margin-bottom: 1rem;">` : ''}
        <h2 style="color: #1a2a6c; margin-bottom: 0.5rem;">${place.name}</h2>
        <div style="display: flex; gap: 1rem; margin-bottom: 1rem;">
            <span style="background: #e9ecef; padding: 4px 12px; border-radius: 12px; font-size: 0.9rem;">${getCategoryName(place.category)}</span>
            <span style="color: #6c757d;">${formatDate(place.date)}</span>
        </div>
        <p style="line-height: 1.6;">${place.description || 'Нет описания'}</p>
        <div style="margin-top: 1.5rem;">
            <button id="delete-place-btn" style="background: #dc3545; color: white; border: none; padding: 8px 16px; border-radius: 4px; cursor: pointer;">Удалить место</button>
        </div>
    `;
    
    placeModal.style.display = 'block';
    
    // Обработчик удаления места
    document.getElementById('delete-place-btn').addEventListener('click', () => {
        if (confirm('Вы уверены, что хотите удалить это место?')) {
            deletePlace(place.id);
            placeModal.style.display = 'none';
        }
    });
    
    // Центрируем карту на выбранном месте
    map.setView([place.lat, place.lng], 8);
}

// Удаление места
function deletePlace(placeId) {
    places = places.filter(place => place.id !== placeId);
    savePlaces();
    renderPlacesList();
    
    // Перерисовываем карту
    map.eachLayer(layer => {
        if (layer instanceof L.Marker) {
            map.removeLayer(layer);
        }
    });
    renderMapMarkers();
}

// Вспомогательные функции
function getCategoryName(category) {
    const categories = {
        'city': 'Город',
        'nature': 'Природа',
        'beach': 'Пляж',
        'mountain': 'Горы',
        'historical': 'Историческое',
        'other': 'Другое'
    };
    return categories[category] || 'Другое';
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// Инициализация приложения при загрузке страницы
document.addEventListener('DOMContentLoaded', initApp);