const gallery = document.getElementById('gallery');
const searchInput = document.getElementById('search');
const countSpan = document.getElementById('count');
const filterButtons = document.querySelectorAll('.filter-buttons button');
const modal = document.getElementById("myModal");
const modalImg = document.getElementById("modalImg");
const closeBtn = document.getElementsByClassName("close")[0];
const prevBtn = document.querySelector(".prev");
const nextBtn = document.querySelector(".next");
const themeToggle = document.getElementById("themeToggle");
const downloadBtn = document.getElementById("downloadBtn");
const modalSize = document.getElementById("modalSize");

let allItems = [];
let currentItems = [];
let currentIndex = 0;

// Загружаем JSON
fetch('images.json')
  .then(res => res.json())
  .then(data => {
    allItems = data;
    renderGallery(allItems);
  });

// Рендер галереи
function renderGallery(items) {
  gallery.innerHTML = '';
  currentItems = items;

  items.forEach(item => {
    const div = document.createElement('div');
    div.className = 'gallery-item';

    div.innerHTML = `
      <img src="${item.src}" alt="${item.alt}" loading="lazy">
      <a href="${item.src}" download>Скачать</a>
      <div class="image-size"></div>
    `;

    const imgElement = div.querySelector("img");
    const sizeDiv = div.querySelector(".image-size");

    imgElement.onload = () => {
      sizeDiv.textContent = `${imgElement.naturalWidth}×${imgElement.naturalHeight}px`;
    };

    const realIndex = allItems.indexOf(item);
    imgElement.addEventListener("click", () => openModal(realIndex));

    gallery.appendChild(div);
  });

  updateCount();
}

function updateCount() {
  countSpan.textContent = gallery.children.length;
}

function openModal(index) {
  modal.style.display = "block";

  currentIndex = currentItems.findIndex(item => allItems.indexOf(item) === index);
  const currentItem = currentItems[currentIndex];

  modalImg.src = currentItem.src;
  downloadBtn.href = currentItem.src;
  downloadBtn.download = currentItem.alt || "image";

  modalImg.onload = () => {
    modalSize.textContent = `${modalImg.naturalWidth}×${modalImg.naturalHeight}px`;
  };
}

function showNext(n) {
  if (!currentItems.length) return;
  currentIndex += n;
  if (currentIndex < 0) currentIndex = currentItems.length - 1;
  if (currentIndex >= currentItems.length) currentIndex = 0;

  const currentItem = currentItems[currentIndex];
  modalImg.src = currentItem.src;
  downloadBtn.href = currentItem.src;
  downloadBtn.download = currentItem.alt || "image";

  modalImg.onload = () => {
    modalSize.textContent = `${modalImg.naturalWidth}×${modalImg.naturalHeight}px`;
  };
}

// Поиск
searchInput.addEventListener('input', function() {
  const value = this.value.toLowerCase();
  const filtered = allItems.filter(item =>
    item.alt.toLowerCase().includes(value) ||
    item.category.toLowerCase().includes(value) ||
    item.tags.some(tag => tag.toLowerCase().includes(value))
  );
  renderGallery(filtered);
  filterButtons.forEach(btn => btn.classList.remove('active'));
});

// Фильтры по тегам
filterButtons.forEach(button => {
  button.addEventListener('click', () => {
    filterButtons.forEach(btn => btn.classList.remove('active'));
    button.classList.add('active');

    const tag = button.getAttribute('data-tag').toLowerCase();
    searchInput.value = "";

    if (tag === 'all') {
      renderGallery(allItems);
    } else {
      const filtered = allItems.filter(item =>
        item.tags.some(t => t.toLowerCase() === tag)
      );
      renderGallery(filtered);
    }
  });
});


// Закрытие модалки и стрелки
closeBtn.onclick = () => modal.style.display = "none";
window.onclick = (e) => { if (e.target === modal) modal.style.display = "none"; };
prevBtn.onclick = () => showNext(-1);
nextBtn.onclick = () => showNext(1);

document.addEventListener("keydown", (e) => {
  if (modal.style.display === "block") {
    if (e.key === "ArrowLeft") showNext(-1);
    if (e.key === "ArrowRight") showNext(1);
    if (e.key === "Escape") modal.style.display = "none";
  }
});

// Переключение темы
themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("light");
  themeToggle.textContent = document.body.classList.contains("light") ? "🌙 Тёмная" : "☀️ Светлая";
});
