// Global variables
let currentRotation = 0;
let currentZoom = 100;
let currentFilter = 'none';
let currentBrightness = 100;
let currentContrast = 100;
let flipH = 1;
let flipV = 1;
let uploadedFiles = [];
let currentMediaElement = null;
let currentMediaType = null;

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    const fileInput = document.getElementById('fileInput');
    const uploadLabel = document.querySelector('.upload-label');
    
    // File input change
    fileInput.addEventListener('change', handleFileSelect);
    
    // Drag and drop
    uploadLabel.addEventListener('dragover', handleDragOver);
    uploadLabel.addEventListener('drop', handleDrop);
    uploadLabel.addEventListener('dragleave', handleDragLeave);
});

// Handle file selection
function handleFileSelect(e) {
    const files = e.target.files;
    if (files.length > 0) {
        processFiles(files);
    }
}

// Handle drag over
function handleDragOver(e) {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.style.borderColor = '#764ba2';
    e.currentTarget.style.background = '#e0e7ff';
}

// Handle drag leave
function handleDragLeave(e) {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.style.borderColor = '#667eea';
    e.currentTarget.style.background = '#f8f9ff';
}

// Handle drop
function handleDrop(e) {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.style.borderColor = '#667eea';
    e.currentTarget.style.background = '#f8f9ff';
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
        processFiles(files);
    }
}

// Process files
function processFiles(files) {
    Array.from(files).forEach(file => {
        if (file.type.startsWith('image/') || file.type.startsWith('video/')) {
            const fileData = {
                file: file,
                url: URL.createObjectURL(file),
                type: file.type.startsWith('image/') ? 'image' : 'video',
                name: file.name
            };
            
            uploadedFiles.push(fileData);
            addToGallery(fileData);
            
            // Display first file
            if (uploadedFiles.length === 1) {
                displayMedia(fileData);
            }
        }
    });
}

// Add to gallery
function addToGallery(fileData) {
    const gallery = document.getElementById('gallery');
    const item = document.createElement('div');
    item.className = 'gallery-item';
    
    if (fileData.type === 'image') {
        const img = document.createElement('img');
        img.src = fileData.url;
        img.alt = fileData.name;
        item.appendChild(img);
    } else {
        const video = document.createElement('video');
        video.src = fileData.url;
        video.muted = true;
        item.appendChild(video);
    }
    
    // Delete button
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-btn';
    deleteBtn.innerHTML = '×';
    deleteBtn.onclick = (e) => {
        e.stopPropagation();
        removeFromGallery(fileData, item);
    };
    item.appendChild(deleteBtn);
    
    // Click to display
    item.onclick = () => displayMedia(fileData);
    
    gallery.appendChild(item);
}

// Remove from gallery
function removeFromGallery(fileData, element) {
    const index = uploadedFiles.indexOf(fileData);
    if (index > -1) {
        uploadedFiles.splice(index, 1);
        URL.revokeObjectURL(fileData.url);
        element.remove();
        
        // Display next file if current was removed
        if (currentMediaElement === fileData && uploadedFiles.length > 0) {
            displayMedia(uploadedFiles[0]);
        } else if (uploadedFiles.length === 0) {
            hideMedia();
        }
    }
}

// Display media
function displayMedia(fileData) {
    const imageDisplay = document.getElementById('imageDisplay');
    const videoDisplay = document.getElementById('videoDisplay');
    
    resetAll();
    
    if (fileData.type === 'image') {
        imageDisplay.src = fileData.url;
        imageDisplay.style.display = 'block';
        videoDisplay.style.display = 'none';
        currentMediaElement = imageDisplay;
        currentMediaType = 'image';
    } else {
        videoDisplay.src = fileData.url;
        videoDisplay.style.display = 'block';
        imageDisplay.style.display = 'none';
        currentMediaElement = videoDisplay;
        currentMediaType = 'video';
    }
}

// Hide media
function hideMedia() {
    const imageDisplay = document.getElementById('imageDisplay');
    const videoDisplay = document.getElementById('videoDisplay');
    imageDisplay.style.display = 'none';
    videoDisplay.style.display = 'none';
    currentMediaElement = null;
    currentMediaType = null;
}

// Rotation functions
function rotate(degrees) {
    currentRotation += degrees;
    applyTransforms();
}

function resetRotation() {
    currentRotation = 0;
    applyTransforms();
}

// Zoom functions
function updateZoom(value) {
    currentZoom = parseInt(value);
    document.getElementById('zoomValue').textContent = currentZoom + '%';
    applyTransforms();
}

function zoomIn() {
    currentZoom = Math.min(200, currentZoom + 10);
    document.getElementById('zoomSlider').value = currentZoom;
    document.getElementById('zoomValue').textContent = currentZoom + '%';
    applyTransforms();
}

function zoomOut() {
    currentZoom = Math.max(50, currentZoom - 10);
    document.getElementById('zoomSlider').value = currentZoom;
    document.getElementById('zoomValue').textContent = currentZoom + '%';
    applyTransforms();
}

// Filter functions
function applyFilter(filter) {
    currentFilter = filter;
    applyTransforms();
}

// Brightness
function updateBrightness(value) {
    currentBrightness = parseInt(value);
    document.getElementById('brightnessValue').textContent = currentBrightness + '%';
    applyTransforms();
}

// Contrast
function updateContrast(value) {
    currentContrast = parseInt(value);
    document.getElementById('contrastValue').textContent = currentContrast + '%';
    applyTransforms();
}

// Flip functions
function flipHorizontal() {
    flipH *= -1;
    applyTransforms();
}

function flipVertical() {
    flipV *= -1;
    applyTransforms();
}

// Apply all transforms
function applyTransforms() {
    if (!currentMediaElement) return;
    
    let filterCSS = '';
    
    // Apply filter
    switch(currentFilter) {
        case 'grayscale':
            filterCSS += 'grayscale(100%) ';
            break;
        case 'sepia':
            filterCSS += 'sepia(100%) ';
            break;
        case 'invert':
            filterCSS += 'invert(100%) ';
            break;
        case 'blur':
            filterCSS += 'blur(5px) ';
            break;
    }
    
    // Apply brightness and contrast
    filterCSS += `brightness(${currentBrightness}%) contrast(${currentContrast}%)`;
    
    const scale = currentZoom / 100;
    const transform = `rotate(${currentRotation}deg) scale(${scale * flipH}, ${scale * flipV})`;
    
    currentMediaElement.style.filter = filterCSS;
    currentMediaElement.style.transform = transform;
}

// Reset all
function resetAll() {
    currentRotation = 0;
    currentZoom = 100;
    currentFilter = 'none';
    currentBrightness = 100;
    currentContrast = 100;
    flipH = 1;
    flipV = 1;
    
    document.getElementById('zoomSlider').value = 100;
    document.getElementById('zoomValue').textContent = '100%';
    document.getElementById('brightnessSlider').value = 100;
    document.getElementById('brightnessValue').textContent = '100%';
    document.getElementById('contrastSlider').value = 100;
    document.getElementById('contrastValue').textContent = '100%';
    
    if (currentMediaElement) {
        currentMediaElement.style.filter = '';
        currentMediaElement.style.transform = '';
    }
}

// Download media with effects applied
function downloadMedia() {
    if (!currentMediaElement) {
        alert('Vui lòng chọn một file để tải xuống!');
        return;
    }
    
    if (currentMediaType === 'image') {
        downloadImage();
    } else {
        // For video, we'll just download the original
        const currentFile = uploadedFiles.find(f => 
            (f.type === 'video' && currentMediaElement.src === f.url)
        );
        if (currentFile) {
            const link = document.createElement('a');
            link.href = currentFile.url;
            link.download = 'edited_' + currentFile.name;
            link.click();
        }
    }
}

// Download image with effects
function downloadImage() {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = currentMediaElement;
    
    // Set canvas size based on rotation
    if (currentRotation % 180 === 0) {
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
    } else {
        canvas.width = img.naturalHeight;
        canvas.height = img.naturalWidth;
    }
    
    // Save context state
    ctx.save();
    
    // Move to center
    ctx.translate(canvas.width / 2, canvas.height / 2);
    
    // Apply rotation
    ctx.rotate(currentRotation * Math.PI / 180);
    
    // Apply flip
    ctx.scale(flipH, flipV);
    
    // Apply filters
    let filterCSS = '';
    switch(currentFilter) {
        case 'grayscale':
            filterCSS += 'grayscale(100%) ';
            break;
        case 'sepia':
            filterCSS += 'sepia(100%) ';
            break;
        case 'invert':
            filterCSS += 'invert(100%) ';
            break;
        case 'blur':
            filterCSS += 'blur(5px) ';
            break;
    }
    filterCSS += `brightness(${currentBrightness}%) contrast(${currentContrast}%)`;
    ctx.filter = filterCSS;
    
    // Draw image
    ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
    
    // Restore context
    ctx.restore();
    
    // Download
    canvas.toBlob(blob => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'edited_image_' + Date.now() + '.png';
        link.click();
        URL.revokeObjectURL(url);
    });
}

// Helper function to upload to GitHub (requires GitHub Personal Access Token)
// This is a placeholder - you'll need to set up GitHub API
function uploadToGitHub(file) {
    // This requires GitHub Personal Access Token and repository setup
    console.log('To upload to GitHub, you need to:');
    console.log('1. Create a Personal Access Token at https://github.com/settings/tokens');
    console.log('2. Use GitHub API to upload files');
    console.log('3. Or simply commit and push using Git commands');
    
    alert('Để upload lên GitHub:\n1. Sao chép file vào thư mục media/\n2. Dùng Git commands để commit và push');
}

// Keyboard shortcuts
document.addEventListener('keydown', function(e) {
    if (!currentMediaElement) return;
    
    // Ctrl/Cmd + Arrow keys for rotation
    if ((e.ctrlKey || e.metaKey) && e.key === 'ArrowLeft') {
        e.preventDefault();
        rotate(-90);
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 'ArrowRight') {
        e.preventDefault();
        rotate(90);
    }
    
    // + and - for zoom
    if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        zoomIn();
    }
    if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        zoomOut();
    }
    
    // R for reset
    if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        resetAll();
    }
});
