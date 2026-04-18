const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const genreButtons = document.querySelectorAll('.genre-btn');
const checkboxes = document.querySelectorAll('.checkbox__input');
const bookCards = document.querySelectorAll('.book-card');
const totalValueStat = document.querySelector('.stats .stat:nth-child(2) .stat__value');

const bookPrices = {
  'Cien Años de Soledad': 289,
  'El Principito': 159,
  'Pedro Paramo': 219,
  'La Casa de los Espiritus': 329,
  'Rayuela': 299,
  'Veinte Poemas de Amor': 189,
  'El Laberinto de la Soledad': 249,
  'Los de Abajo': 179,
  'Como Agua para Chocolate': 239,
  'La Sombra del Viento': 359,
  'Donde Viven los Monstruos': 279,
  'Breve Historia de Mexico': 319
};

let activeGenre = 'Todos';
let searchTerm = '';
let activeFilters = {
  disponibles: true,
  stockBajo: false,
  agotados: false
};

const books = Array.from(bookCards).map((card) => ({
  element: card,
  title: card.querySelector('.book-card__title').textContent,
  genre: card.querySelector('.book-card__genre').textContent.trim(),
  stock: parseInt(card.getAttribute('data-stock')),
  price: bookPrices[card.querySelector('.book-card__title').textContent] || 0
}));

document.addEventListener('DOMContentLoaded', () => {
  setupEventListeners();
  updateDisplay();
});

function setupEventListeners() {
  searchBtn.addEventListener('click', () => {
    searchTerm = searchInput.value.toLowerCase().trim();
    const hasMatch = books.some((book) => book.title.toLowerCase().includes(searchTerm));
    
    if (searchTerm && !hasMatch) {
      alert(`No se encontraron libros con el nombre: "${searchInput.value}"`);
      searchTerm = '';
      searchInput.value = '';
    }
    updateDisplay();
  });

  searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') searchBtn.click();
  });

  genreButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      genreButtons.forEach((b) => b.classList.remove('genre-btn--active'));
      btn.classList.add('genre-btn--active');
      activeGenre = btn.textContent.trim();
      updateDisplay();
    });
  });

  checkboxes.forEach((checkbox, index) => {
    checkbox.addEventListener('change', () => {
      if (index === 0) activeFilters.disponibles = checkbox.checked;
      if (index === 1) activeFilters.stockBajo = checkbox.checked;
      if (index === 2) activeFilters.agotados = checkbox.checked;
      updateDisplay();
    });
  });
}

function getFilteredBooks() {
  return books.filter((book) => {
    if (searchTerm && !book.title.toLowerCase().includes(searchTerm)) return false;
    if (activeGenre !== 'Todos' && book.genre !== activeGenre) return false;

    const isLowStock = book.stock < 3;
    const isOutOfStock = book.stock === 0;

    if (isOutOfStock && !activeFilters.agotados) return false;
    if (isLowStock && !isOutOfStock && !activeFilters.stockBajo) return false;
    if (!isLowStock && !isOutOfStock && !activeFilters.disponibles) return false;

    return true;
  });
}

function hasLowStockBooks(filteredBooks) {
  return filteredBooks.some((book) => book.stock < 3);
}

function calculateTotalValue(filteredBooks) {
  return filteredBooks.reduce((total, book) => total + (book.price * book.stock), 0);
}

function getStatistics(filteredBooks) {
  return {
    totalBooks: filteredBooks.length,
    totalValue: calculateTotalValue(filteredBooks),
    averageStock: filteredBooks.length > 0 
      ? Math.round(filteredBooks.reduce((sum, book) => sum + book.stock, 0) / filteredBooks.length)
      : 0,
    lowStockCount: filteredBooks.filter((book) => book.stock < 3).length
  };
}

function updateDisplay() {
  const filteredBooks = getFilteredBooks();
  books.forEach((book) => {
    const isVisible = filteredBooks.some((filtered) => filtered.title === book.title);
    book.element.style.display = isVisible ? 'flex' : 'none';
  });
  updateInventory(filteredBooks);
  updateAlert(filteredBooks);
}

function updateInventory(filteredBooks) {
  const totalValue = calculateTotalValue(filteredBooks);
  const stats = getStatistics(filteredBooks);
  totalValueStat.textContent = `$${totalValue.toLocaleString('es-MX')}`;
  
  const valueLabel = totalValueStat.nextElementSibling;
  valueLabel.textContent = stats.totalBooks === books.length 
    ? 'Valor Total MXN' 
    : `Valor (${stats.totalBooks} visibles)`;
}

function updateAlert(filteredBooks) {
  const alert = document.querySelector('.alert');
  
  if (hasLowStockBooks(filteredBooks)) {
    const lowStockBooks = filteredBooks.filter((book) => book.stock < 3);
    const titles = lowStockBooks.map((book) => book.title).join(', ');
    
    alert.querySelector('.alert__title').textContent = 
      `Atención: ${lowStockBooks.length} título${lowStockBooks.length > 1 ? 's' : ''} en stock crítico`;
    alert.querySelector('.alert__text').textContent = 
      `${titles} ${lowStockBooks.length > 1 ? 'tienen' : 'tiene'} menos de 3 unidades.`;
    alert.style.display = 'flex';
  } else {
    alert.style.display = 'none';
  }
}
