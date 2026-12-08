const filterIds = {
    search: 'filter-search',
    type: 'filter-type',
    form: 'filter-form',
    finish: 'filter-finish',
    brand: 'filter-brand',
    status: 'filter-status',
    reset: 'filter-reset',
};

// Create an object where keys are 'brand', 'search', etc.
const filterElements = Object.fromEntries(
    Object.entries(filterIds).map(([key, id]) => [key, document.getElementById(id)])
);

// Initialize finder on page load
initializeFinder();
displayResults(foundationsData);
initializeModal();

function initializeFinder() {
    populateFilter(filterElements.type, 'type');
    populateFilter(filterElements.form, 'form');
    populateFilter(filterElements.finish, 'finish');
    populateFilter(filterElements.brand, 'brand');

    for (const [key, element] of Object.entries(filterElements)) {
        if (!element) continue;

        const event = key === 'search' ? 'input' : key === 'reset' ? 'click' : 'change';
        const callback = key === 'reset' ? resetFilters : filterResults;
        element.addEventListener(event, callback);
    }
}

function populateFilter(select, property) {
    const values = [...new Set(foundationsData.map(item => item[property]).filter(Boolean))]
        .sort((a, b) => a.localeCompare(b));

    values.forEach(value => {
        const option = document.createElement('option');
        option.value = value;
        option.textContent = value.replace(/\b[a-z]/g, letter => letter.toUpperCase());
        select.appendChild(option);
    });
}

const filterToggle = document.getElementById('toggle-filters');
const filterContainer = document.getElementById('filter-container');

filterToggle.addEventListener('click', function() {
    filterToggle.classList.toggle('collapsed');
    filterContainer.classList.toggle('collapsed');
});     

function filterResults() {
    const searchTerm = filterElements.search?.value.toLowerCase() || '';
    const typeFilter = filterElements.type?.value || '';
    const formFilter = filterElements.form?.value || '';
    const finishFilter = filterElements.finish?.value || '';
    const brandFilter = filterElements.brand?.value || '';
    const statusFilter = filterElements.status?.value || '';

    const filtered = foundationsData.filter(foundation => {
        const matchesSearch = !searchTerm || 
            foundation.brand.toLowerCase().includes(searchTerm) ||
            foundation.product.toLowerCase().includes(searchTerm) ||
            foundation.shade.toLowerCase().includes(searchTerm);

        const matchesType = !typeFilter || foundation.type === typeFilter;
        const matchesForm = !formFilter || foundation.form === formFilter;
        const matchesFinish = !finishFilter || foundation.finish === finishFilter;
        const matchesBrand = !brandFilter || foundation.brand === brandFilter;
        const matchesStatus = !statusFilter || foundation.status === statusFilter;

        return matchesSearch && matchesType && matchesForm && matchesFinish && matchesBrand && matchesStatus;
    });

    displayResults(filtered);
}

function getStatusBadgeHTML(status) {
    if (status === 'holy-grail') return '<span class="badge holy-grail"><span class="badge-mark" aria-hidden="true">✦</span>Holy Grail</span>';
    if (status === 'good') return '<span class="badge good"><span class="badge-mark" aria-hidden="true">✓</span>Good</span>';
    if (status === 'bad') return '<span class="badge bad"><span class="badge-mark" aria-hidden="true"></span>Pass</span>';
    if (status === 'untested') return '<span class="badge untested"><span class="badge-mark" aria-hidden="true">○</span>To swatch</span>';
    return '';
}

function displayResults(results) {
    const container = document.getElementById('results-container');
    const countDiv = document.getElementById('results-count');

    if (results.length === 0) {
        container.innerHTML = '<p class="results-empty">No products found. Try adjusting your filters.</p>';
        countDiv.textContent = '';
        return;
    }

    countDiv.textContent = `Showing ${results.length} product${results.length !== 1 ? 's' : ''}`;

    container.innerHTML = results.map(foundation => {
        const attributes = [
            `<strong>Product type:</strong> ${foundation.type}`,
            foundation.form && `<strong>Form:</strong> ${foundation.form}`,
            foundation.finish && `<strong>Finish:</strong> ${foundation.finish}`,
        ].filter(Boolean).join(' · ');
        const notes = foundation.notes ? `<br/><strong>Notes:</strong> ${foundation.notes}` : '';

        return `
        <div class="result-card" data-foundation-id="${foundation.id}" tabindex="0" role="button">
            <div class="result-swatch" style="background-color: ${foundation.color};"></div>
            <div class="result-info">
                <div class="result-brand">${foundation.brand}</div>
                <div class="result-product">${foundation.product}</div>
                <div class="result-shade">${foundation.shade}</div>
                <div class="result-details">
                    ${attributes}${notes}
                </div>
                <div class="result-badges">
                  ${getStatusBadgeHTML(foundation.status)}
                </div>
            </div>
        </div>
    `;
    }).join('');
    
    // Attach click handlers to cards
    document.querySelectorAll('.result-card').forEach(card => {
        const open = () => {
            const foundationId = parseInt(card.getAttribute('data-foundation-id'));
            const foundation = foundationsData.find(f => f.id === foundationId);
            if (foundation) {
                openModal(foundation);
            }
        };
        card.addEventListener('click', open);
        card.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                open();
            }
        });
    });
}

function resetFilters() {
    // Convert the object values to an array to use forEach
    Object.values(filterElements).forEach(element => {
        if (element) {
            element.value = '';
        }
    });
    // Refresh the UI with the original full dataset
    displayResults(foundationsData);
    document.getElementById('search')?.classList.remove('has-value');
    if (document.activeElement !== filterElements.search) {
        document.getElementById('search')?.classList.remove('is-open');
        document.getElementById('search-toggle')?.setAttribute('aria-expanded', 'false');
    }
}

const gridViewToggle = document.getElementById('toggle-grid');
const listViewToggle = document.getElementById('toggle-list');
const resultsContainer = document.getElementById('results-container');

const switchView = function(view) {
    const isGrid = view === 'grid';

    // Toggle 'grid' class
    resultsContainer.classList.toggle('grid', isGrid);
    
    // Button states
    gridViewToggle.classList.toggle('active', isGrid);
    listViewToggle.classList.toggle('active', !isGrid);
    gridViewToggle.setAttribute('aria-pressed', String(isGrid));
    listViewToggle.setAttribute('aria-pressed', String(!isGrid));
    try { localStorage.setItem('view', view); } catch (e) {}
};

// Event Listeners
gridViewToggle.addEventListener('click', () => switchView('grid'));
listViewToggle.addEventListener('click', () => switchView('list'));

// Initialization: list by default, remember the last choice
let savedView = 'list';
try { savedView = localStorage.getItem('view') === 'grid' ? 'grid' : 'list'; } catch (e) {}
switchView(savedView);

// ==== SEARCH ====
// "Search" opens into a field at the top right; Escape or Close shuts it.
const searchBox = document.getElementById('search');
const searchToggle = document.getElementById('search-toggle');
const searchClose = document.getElementById('search-close');
const searchInput = filterElements.search;

function openSearch() {
    searchBox.classList.add('is-open');
    searchToggle.setAttribute('aria-expanded', 'true');
    searchInput.focus();
}
function closeSearch({ clear = false } = {}) {
    if (clear && searchInput.value) {
        searchInput.value = '';
        filterResults();
    }
    if (searchInput.value) return; // keep an active search visible
    searchBox.classList.remove('is-open');
    searchToggle.setAttribute('aria-expanded', 'false');
    searchToggle.focus({ preventScroll: true });
}
searchToggle.addEventListener('click', openSearch);
searchClose.addEventListener('click', () => closeSearch({ clear: true }));
searchInput.addEventListener('input', () => {
    searchBox.classList.toggle('has-value', searchInput.value !== '');
});
searchInput.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        event.preventDefault();
        closeSearch({ clear: true });
    }
});
searchBox.addEventListener('focusout', () => {
    setTimeout(() => {
        if (!searchBox.contains(document.activeElement) && !searchInput.value) {
            searchBox.classList.remove('is-open');
            searchToggle.setAttribute('aria-expanded', 'false');
        }
    }, 0);
});

// ==== TOOLTIPS ====
// Escape hides an open tooltip (WCAG 1.4.13) until the pointer or focus moves on.
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') document.body.classList.add('tooltips-hidden');
});
['mouseover', 'focusin'].forEach(type => {
    document.addEventListener(type, () => document.body.classList.remove('tooltips-hidden'));
});

// ==== MODAL FUNCTIONALITY ====
function initializeModal() {
    const modal = document.getElementById('swatch-modal');
    const modalClose = document.getElementById('modal-close');
    const modalCloseBtn = document.getElementById('modal-close-btn');
    
    modalClose.addEventListener('click', () => modal.close());
    modalCloseBtn.addEventListener('click', () => modal.close());
}

function openModal(foundation) {
    const modal = document.getElementById('swatch-modal');
    
    // Populate modal content
    document.getElementById('modal-swatch').style.backgroundColor = foundation.color;
    document.getElementById('modal-brand').textContent = foundation.brand;
    document.getElementById('modal-product').textContent = foundation.product;
    document.getElementById('modal-shade').textContent = foundation.shade;
    document.getElementById('modal-type').textContent = formatFacetValue(foundation.type);
    document.getElementById('modal-form').textContent = formatFacetValue(foundation.form) || 'Not recorded';
    document.getElementById('modal-finish').textContent = formatFacetValue(foundation.finish) || 'Not recorded';
    const statusLabels = {
        'holy-grail': 'Holy Grail',
        good: 'Good',
        bad: 'Pass',
        untested: 'To swatch',
    };
    document.getElementById('modal-status').textContent = statusLabels[foundation.status] || 'Unknown';
    
    const notesElement = document.getElementById('modal-notes');
    if (foundation.notes) {
        notesElement.textContent = foundation.notes;
        notesElement.style.display = 'block';
    } else {
        notesElement.style.display = 'none';
    }

    function formatFacetValue(value = '') {
        return value.replace(/\b[a-z]/g, letter => letter.toUpperCase());
    }
    
    // Make main content inert while modal is open
    document.querySelector('.page').inert = true;
    
    modal.showModal();
    
    // Restore inert when modal closes
    modal.addEventListener('close', () => {
        document.querySelector('.page').inert = false;
    }, { once: true });
}
