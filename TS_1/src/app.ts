// Получаем элементы DOM
const canvas = document.getElementById('canvas') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;
const colorPicker = document.getElementById('colorPicker') as HTMLInputElement;
const colorSwatches = document.querySelectorAll('.color-swatch');
const brushSize = document.getElementById('brushSize') as HTMLInputElement;
const brushSizeValue = document.getElementById('brushSizeValue') as HTMLSpanElement;
const newBtn = document.getElementById('newBtn') as HTMLButtonElement;
const saveBtn = document.getElementById('saveBtn') as HTMLButtonElement;
const clearGalleryBtn = document.getElementById('clearGalleryBtn') as HTMLButtonElement;
const gallery = document.getElementById('gallery') as HTMLDivElement;
const drawingNameInput = document.getElementById('name') as HTMLInputElement;

// Устанавливаем начальные значение
let isDrawing = false;
let lastX = 0;
let lastY = 0;
let currentColor = '#000000';

// Функции для очистки холста
export let clearCanvas = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawingNameInput.value = '';
};

// Функция для рисования
export let draw = (e: MouseEvent) => {
    if (!isDrawing) return; // если не в режиме рисования, выходим
    ctx.lineWidth = parseInt(brushSize.value, 10);
    ctx.lineCap = 'round';
    ctx.strokeStyle = currentColor; // устанавливаем цвет линии
    ctx.beginPath();
    ctx.moveTo(lastX, lastY); // начинаем с последней позиции
    ctx.lineTo(e.offsetX, e.offsetY); // рисуем линию до текущей позиции
    ctx.stroke();
    [lastX, lastY] = [e.offsetX, e.offsetY]; // обновляем последнюю подицию
};

// ... (other event listeners and initializations remain the same)

// Фукнции для сохранения рисунка
export let saveDrawing = async () => {
    const image = canvas.toDataURL('image/png');
    const name = drawingNameInput.value.trim() || 'Untitled';
    //const imageName = `${name}.png`;

    if (ctx.getImageData(0, 0, canvas.width, canvas.height).data.every(v => v === 0)) {
    alert('Нарисуйте что-нибудь перед сохранением!');
    return;
}

    const response = await fetch('/save', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ image, name })
    });
    const data = await response.json();
    console.log(data.message);
    clearCanvas();
    loadGallery(); // перезагружаем галерею
};

// ... (saveBtn event listener remains the same)

// Функция для удаления рисунка
export let deleteDrawing = async (filename:string) => {
    const response = await fetch(`/images/${filename}`, {
        method: 'DELETE'
    });
    const data = await response.json();
    console.log(data.message);
    loadGallery(); //перезагружаем галерею
};

// ... (clearGalleryBtn event listener remains the same)

// Функция для очистки галереи
export let clearGallery = async () => {
    const response = await fetch('/images', {
        method: 'DELETE'
    });
    const data = await response.json();
    console.log(data.message);
    loadGallery();
};

// Функция для загрузки галереи
export let loadGallery = async () => {
    const response = await fetch('/images');
    const images = await response.json();
    gallery.innerHTML = ''; // очищаем галерею
    images.forEach((image: string) => {
        const imgContainer = document.createElement('div');
        imgContainer.className = 'gallery-item';

        const imgElement = document.createElement('img');
        imgElement.src = `img/${image}`;

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-btn';
        deleteBtn.innerHTML = '<i class="fas fa-trash"></i>';
        deleteBtn.addEventListener('click', () => deleteDrawing(image));

        const nameElement = document.createElement('p');
        nameElement.textContent = image.replace(/\.png$/i, '');
        nameElement.className = 'image-name';

        imgContainer.appendChild(imgElement);
        imgContainer.appendChild(deleteBtn);
        imgContainer.appendChild(nameElement)
        gallery.appendChild(imgContainer);
    });
};

// Загружаем галерею при загрузке страницы
if (typeof window !== 'undefined') {
    loadGallery();
}