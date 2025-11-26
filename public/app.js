// API Base URL
const API_URL = window.location.origin + '/api';

// Map instances
let mainMap = null;
let contributeMap = null;
let markers = [];
let selectedLocation = null;

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initMaps();
    initForms();
    loadTowers();
    loadStats();
});

// Navigation
function initNavigation() {
    const navButtons = document.querySelectorAll('.nav-btn');
    const views = document.querySelectorAll('.view');

    navButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const viewName = btn.dataset.view;

            // Update active states
            navButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            views.forEach(v => v.classList.remove('active'));
            document.getElementById(`${viewName}-view`).classList.add('active');

            // Invalidate map size when switching to map view
            if (viewName === 'map' && mainMap) {
                setTimeout(() => mainMap.invalidateSize(), 100);
            }
            if (viewName === 'contribute' && contributeMap) {
                setTimeout(() => contributeMap.invalidateSize(), 100);
            }
        });
    });
}

// Initialize maps
function initMaps() {
    // Main map
    mainMap = L.map('map').setView([39.8283, -98.5795], 4); // Center of USA
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19
    }).addTo(mainMap);

    // Contribute map
    contributeMap = L.map('contribute-map').setView([39.8283, -98.5795], 4);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19
    }).addTo(contributeMap);

    // Click handler for contribute map
    contributeMap.on('click', (e) => {
        selectedLocation = e.latlng;
        document.getElementById('latitude').value = e.latlng.lat.toFixed(6);
        document.getElementById('longitude').value = e.latlng.lng.toFixed(6);

        // Add or update marker
        if (window.locationMarker) {
            contributeMap.removeLayer(window.locationMarker);
        }
        window.locationMarker = L.marker([e.latlng.lat, e.latlng.lng]).addTo(contributeMap);
    });
}

// Load towers from API
async function loadTowers(filters = {}) {
    try {
        const params = new URLSearchParams(filters);
        const response = await fetch(`${API_URL}/towers?${params}`);
        const data = await response.json();

        displayTowersOnMap(data.towers);
        displayTowersList(data.towers);

        return data.towers;
    } catch (error) {
        console.error('Error loading towers:', error);
        showError('Failed to load tower data');
    }
}

// Display towers on map
function displayTowersOnMap(towers) {
    // Clear existing markers
    markers.forEach(marker => mainMap.removeLayer(marker));
    markers = [];

    // Add markers for each tower
    towers.forEach(tower => {
        const marker = L.marker([tower.latitude, tower.longitude])
            .bindPopup(createPopupContent(tower))
            .addTo(mainMap);
        markers.push(marker);
    });

    // Fit map to show all markers if there are any
    if (markers.length > 0) {
        const group = L.featureGroup(markers);
        mainMap.fitBounds(group.getBounds().pad(0.1));
    }
}

// Create popup content for tower
function createPopupContent(tower) {
    return `
        <div class="popup-content">
            <h4>${tower.network || 'Unknown Network'}</h4>
            <p><strong>Technology:</strong> ${tower.technology || 'N/A'}</p>
            <p><strong>Cell ID:</strong> ${tower.cell_id || 'N/A'}</p>
            <p><strong>LAC:</strong> ${tower.lac || 'N/A'}</p>
            <p><strong>MCC/MNC:</strong> ${tower.mcc || 'N/A'}/${tower.mnc || 'N/A'}</p>
            <p><strong>Signal:</strong> ${tower.signal_strength ? tower.signal_strength + ' dBm' : 'N/A'}</p>
            <p><strong>Frequency:</strong> ${tower.frequency || 'N/A'}</p>
            <p><strong>Location:</strong> ${tower.latitude.toFixed(4)}, ${tower.longitude.toFixed(4)}</p>
            ${tower.address ? `<p><strong>Address:</strong> ${tower.address}</p>` : ''}
            ${tower.notes ? `<p><strong>Notes:</strong> ${tower.notes}</p>` : ''}
            <p><strong>Source:</strong> ${tower.source}</p>
            <p><strong>Added:</strong> ${new Date(tower.created_at).toLocaleDateString()}</p>
        </div>
    `;
}

// Display towers in list view
function displayTowersList(towers) {
    const tbody = document.getElementById('tower-list');
    const count = document.getElementById('tower-count');

    count.textContent = `Showing ${towers.length} tower(s)`;

    tbody.innerHTML = towers.map(tower => `
        <tr>
            <td>${tower.id}</td>
            <td>${tower.network || 'N/A'}</td>
            <td>${tower.technology || 'N/A'}</td>
            <td>${tower.cell_id || 'N/A'}</td>
            <td>${tower.latitude.toFixed(4)}, ${tower.longitude.toFixed(4)}</td>
            <td>${tower.signal_strength ? tower.signal_strength + ' dBm' : 'N/A'}</td>
            <td>${tower.frequency || 'N/A'}</td>
            <td>${tower.source}</td>
            <td>${new Date(tower.created_at).toLocaleDateString()}</td>
        </tr>
    `).join('');
}

// Load statistics
async function loadStats() {
    try {
        const response = await fetch(`${API_URL}/stats`);
        const stats = await response.json();

        document.getElementById('total-towers').textContent = stats.total_towers;

        // Network stats
        const networkStats = document.getElementById('network-stats');
        networkStats.innerHTML = stats.by_network.map(item => `
            <div class="stat-item">
                <span class="stat-label">${item.network || 'Unknown'}</span>
                <span class="stat-count">${item.count}</span>
            </div>
        `).join('');

        // Technology stats
        const techStats = document.getElementById('tech-stats');
        techStats.innerHTML = stats.by_technology.map(item => `
            <div class="stat-item">
                <span class="stat-label">${item.technology || 'Unknown'}</span>
                <span class="stat-count">${item.count}</span>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

// Initialize forms
function initForms() {
    // Filter form
    document.getElementById('apply-filters').addEventListener('click', applyFilters);
    document.getElementById('clear-filters').addEventListener('click', clearFilters);

    // Contribute form
    const form = document.getElementById('contribute-form');
    form.addEventListener('submit', handleContributeSubmit);

    // Pick location button
    document.getElementById('pick-location').addEventListener('click', () => {
        // Switch to contribute view and focus on map
        document.querySelector('[data-view="contribute"]').click();
        setTimeout(() => {
            contributeMap.invalidateSize();
            alert('Click on the map to select tower location');
        }, 200);
    });
}

// Apply filters
function applyFilters() {
    const filters = {};

    const network = document.getElementById('network-filter').value;
    const technology = document.getElementById('tech-filter').value;

    if (network) filters.network = network;
    if (technology) filters.technology = technology;

    loadTowers(filters);
}

// Clear filters
function clearFilters() {
    document.getElementById('network-filter').value = '';
    document.getElementById('tech-filter').value = '';
    loadTowers();
}

// Handle contribute form submission
async function handleContributeSubmit(e) {
    e.preventDefault();

    const formData = {
        latitude: parseFloat(document.getElementById('latitude').value),
        longitude: parseFloat(document.getElementById('longitude').value),
        network: document.getElementById('network').value,
        technology: document.getElementById('technology').value,
        cell_id: document.getElementById('cell-id').value,
        lac: document.getElementById('lac').value,
        mcc: document.getElementById('mcc').value,
        mnc: document.getElementById('mnc').value,
        signal_strength: document.getElementById('signal-strength').value ?
            parseInt(document.getElementById('signal-strength').value) : null,
        frequency: document.getElementById('frequency').value,
        address: document.getElementById('address').value,
        notes: document.getElementById('notes').value,
        contributor_name: document.getElementById('contributor-name').value,
        contributor_email: document.getElementById('contributor-email').value
    };

    try {
        const response = await fetch(`${API_URL}/towers`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });

        const result = await response.json();

        if (response.ok) {
            showSuccess('Tower data submitted successfully! Thank you for your contribution.');
            document.getElementById('contribute-form').reset();
            if (window.locationMarker) {
                contributeMap.removeLayer(window.locationMarker);
            }
            loadTowers();
            loadStats();
        } else {
            showError(result.error || 'Failed to submit tower data');
        }
    } catch (error) {
        console.error('Error submitting tower:', error);
        showError('Failed to submit tower data');
    }
}

// Show success message
function showSuccess(message) {
    const div = document.createElement('div');
    div.className = 'success-message show';
    div.textContent = message;
    document.getElementById('contribute-form').insertAdjacentElement('beforebegin', div);

    setTimeout(() => {
        div.remove();
    }, 5000);
}

// Show error message
function showError(message) {
    const div = document.createElement('div');
    div.className = 'error-message show';
    div.textContent = message;
    document.getElementById('contribute-form').insertAdjacentElement('beforebegin', div);

    setTimeout(() => {
        div.remove();
    }, 5000);
}
