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

// AI feature images
let captionImage = null;
let denoiseImage = null;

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
    
    // AI features event listeners
    setupAIFeatures();
    
    // Auto-load media files from media folder
    loadMediaFromFolder();
});

// Setup AI Features
function setupAIFeatures() {
    // Caption image input
    document.getElementById('captionImageInput').addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file && file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = function(event) {
                captionImage = event.target.result;
                const preview = document.getElementById('captionPreview');
                preview.src = captionImage;
                preview.style.display = 'block';
            };
            reader.readAsDataURL(file);
        }
    });
    
    // Denoise image input
    document.getElementById('denoiseImageInput').addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file && file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = function(event) {
                denoiseImage = event.target.result;
                const preview = document.getElementById('denoisePreview');
                preview.src = denoiseImage;
                preview.style.display = 'block';
            };
            reader.readAsDataURL(file);
        }
    });
    
    // Denoise level slider
    document.getElementById('denoiseLevel').addEventListener('input', function(e) {
        document.getElementById('denoiseLevelValue').textContent = e.target.value;
    });
}

// ========== AI FEATURE 1: Generate Image/Video ==========
async function generateMedia() {
    const prompt = document.getElementById('generatePrompt').value.trim();
    const type = document.getElementById('generateType').value;
    const resultDiv = document.getElementById('generateResult');
    
    if (!prompt) {
        resultDiv.innerHTML = '<p style="color: red;">Vui lòng nhập mô tả!</p>';
        return;
    }
    
    // Show loading
    resultDiv.innerHTML = '<div class="spinner"></div><p class="loading">Đang tạo ' + (type === 'image' ? 'ảnh' : 'video') + '...</p>';
    
    try {
        if (type === 'image') {
            // Generate image using Claude API
            const response = await fetch("https://api.anthropic.com/v1/messages", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    model: "claude-sonnet-4-20250514",
                    max_tokens: 1000,
                    messages: [
                        { 
                            role: "user", 
                            content: `Tạo một hình ảnh SVG dựa trên mô tả sau: "${prompt}". Chỉ trả về code SVG hoàn chỉnh, không giải thích gì thêm.` 
                        }
                    ],
                })
            });
            
            const data = await response.json();
            
            if (data.content && data.content[0] && data.content[0].text) {
                let svgCode = data.content[0].text;
                
                // Extract SVG code if wrapped in code blocks
                const svgMatch = svgCode.match(/<svg[\s\S]*<\/svg>/i);
                if (svgMatch) {
                    svgCode = svgMatch[0];
                }
                
                // Display the generated image
                resultDiv.innerHTML = `
                    <p style="color: green; margin-bottom: 10px;">✅ Đã tạo ảnh thành công!</p>
                    <div style="background: white; padding: 10px; border-radius: 8px;">
                        ${svgCode}
                    </div>
                    <button onclick="downloadGeneratedImage()" class="btn btn-success" style="margin-top: 10px; width: 100%;">💾 Tải xuống</button>
                `;
                
                // Store SVG for download
                window.generatedSVG = svgCode;
            } else {
                throw new Error('Không nhận được kết quả từ AI');
            }
            
        } else {
            // For video, we'll create an animated SVG as a demonstration
            resultDiv.innerHTML = `
                <p style="color: orange;">⚠️ Tính năng tạo video đang trong giai đoạn phát triển.</p>
                <p>Hiện tại chỉ hỗ trợ tạo ảnh SVG. Video sẽ được bổ sung trong phiên bản sau!</p>
            `;
        }
        
    } catch (error) {
        console.error('Error:', error);
        resultDiv.innerHTML = '<p style="color: red;">❌ Có lỗi xảy ra: ' + error.message + '</p>';
    }
}

function downloadGeneratedImage() {
    if (!window.generatedSVG) return;
    
    const blob = new Blob([window.generatedSVG], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'generated_image_' + Date.now() + '.svg';
    link.click();
    URL.revokeObjectURL(url);
}

// ========== AI FEATURE 2: Generate Caption ==========
async function generateCaption() {
    const resultDiv = document.getElementById('captionResult');
    
    if (!captionImage) {
        resultDiv.innerHTML = '<p style="color: red;">Vui lòng chọn ảnh trước!</p>';
        return;
    }
    
    // Show loading
    resultDiv.innerHTML = '<div class="spinner"></div><p class="loading">Đang phân tích ảnh...</p>';
    
    try {
        // Extract base64 data
        const base64Data = captionImage.split(',')[1];
        const mediaType = captionImage.split(';')[0].split(':')[1];
        
        const response = await fetch("https://api.anthropic.com/v1/messages", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                model: "claude-sonnet-4-20250514",
                max_tokens: 1000,
                messages: [
                    {
                        role: "user",
                        content: [
                            {
                                type: "image",
                                source: {
                                    type: "base64",
                                    media_type: mediaType,
                                    data: base64Data
                                }
                            },
                            {
                                type: "text",
                                text: "Hãy mô tả chi tiết hình ảnh này bằng tiếng Việt. Bao gồm: chủ thể chính, màu sắc, bố cục, cảm xúc và các chi tiết đáng chú ý."
                            }
                        ]
                    }
                ],
            })
        });
        
        const data = await response.json();
        
        if (data.content && data.content[0] && data.content[0].text) {
            const caption = data.content[0].text;
            resultDiv.innerHTML = `
                <p style="color: green; font-weight: 600; margin-bottom: 10px;">✅ Mô tả ảnh:</p>
                <p style="line-height: 1.6;">${caption}</p>
                <button onclick="copyCaption('${caption.replace(/'/g, "\\'")}');" class="btn btn-success" style="margin-top: 10px; width: 100%;">📋 Copy mô tả</button>
            `;
        } else {
            throw new Error('Không nhận được mô tả từ AI');
        }
        
    } catch (error) {
        console.error('Error:', error);
        resultDiv.innerHTML = '<p style="color: red;">❌ Có lỗi xảy ra: ' + error.message + '</p>';
    }
}

function copyCaption(text) {
    navigator.clipboard.writeText(text).then(() => {
        alert('✅ Đã copy mô tả vào clipboard!');
    });
}

// ========== AI FEATURE 3: Denoise Image ==========
async function denoiseImage() {
    const resultDiv = document.getElementById('denoiseResult');
    const level = document.getElementById('denoiseLevel').value;
    
    if (!denoiseImage) {
        resultDiv.innerHTML = '<p style="color: red;">Vui lòng chọn ảnh trước!</p>';
        return;
    }
    
    // Show loading
    resultDiv.innerHTML = '<div class="spinner"></div><p class="loading">Đang khử nhiễu ảnh...</p>';
    
    try {
        // Use canvas to apply denoising effect
        const img = new Image();
        img.src = denoiseImage;
        
        img.onload = function() {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            
            canvas.width = img.width;
            canvas.height = img.height;
            
            // Draw original image
            ctx.drawImage(img, 0, 0);
            
            // Get image data
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const data = imageData.data;
            
            // Apply median filter for denoising (simplified version)
            const denoisedData = applyMedianFilter(data, canvas.width, canvas.height, parseInt(level));
            
            // Put denoised data back
            for (let i = 0; i < data.length; i++) {
                data[i] = denoisedData[i];
            }
            
            ctx.putImageData(imageData, 0, 0);
            
            // Display result
            const denoisedImageUrl = canvas.toDataURL('image/png');
            resultDiv.innerHTML = `
                <p style="color: green; margin-bottom: 10px;">✅ Đã khử nhiễu thành công!</p>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
                    <div>
                        <p style="font-weight: 600; margin-bottom: 5px;">Trước:</p>
                        <img src="${denoiseImage}" style="max-width: 100%; border-radius: 8px;">
                    </div>
                    <div>
                        <p style="font-weight: 600; margin-bottom: 5px;">Sau:</p>
                        <img src="${denoisedImageUrl}" style="max-width: 100%; border-radius: 8px;">
                    </div>
                </div>
                <button onclick="downloadDenoisedImage('${denoisedImageUrl}')" class="btn btn-success" style="margin-top: 10px; width: 100%;">💾 Tải xuống</button>
            `;
            
            window.denoisedImage = denoisedImageUrl;
        };
        
    } catch (error) {
        console.error('Error:', error);
        resultDiv.innerHTML = '<p style="color: red;">❌ Có lỗi xảy ra: ' + error.message + '</p>';
    }
}

function applyMedianFilter(data, width, height, strength) {
    const output = new Uint8ClampedArray(data);
    const windowSize = Math.min(strength, 5); // Max window size of 5
    const halfWindow = Math.floor(windowSize / 2);
    
    for (let y = halfWindow; y < height - halfWindow; y++) {
        for (let x = halfWindow; x < width - halfWindow; x++) {
            for (let c = 0; c < 3; c++) { // RGB channels only
                const values = [];
                
                // Collect neighboring pixel values
                for (let wy = -halfWindow; wy <= halfWindow; wy++) {
                    for (let wx = -halfWindow; wx <= halfWindow; wx++) {
                        const idx = ((y + wy) * width + (x + wx)) * 4 + c;
                        values.push(data[idx]);
                    }
                }
                
                // Sort and get median
                values.sort((a, b) => a - b);
                const median = values[Math.floor(values.length / 2)];
                
                // Set output pixel
                const outIdx = (y * width + x) * 4 + c;
                output[outIdx] = median;
            }
        }
    }
    
    return output;
}

function downloadDenoisedImage(dataUrl) {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = 'denoised_image_' + Date.now() + '.png';
    link.click();
}

// ========== ORIGINAL FUNCTIONS (from previous version) ==========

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
        if (fileData.url && !fileData.isFromFolder) {
            URL.revokeObjectURL(fileData.url);
        }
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

// Load media files from media folder
function loadMediaFromFolder() {
    if (typeof mediaFiles === 'undefined') {
        console.log('Không tìm thấy media-list.js hoặc chưa có file media nào');
        return;
    }
    
    // Load images
    if (mediaFiles.images && mediaFiles.images.length > 0) {
        mediaFiles.images.forEach(imagePath => {
            loadMediaFile(imagePath, 'image');
        });
    }
    
    // Load videos
    if (mediaFiles.videos && mediaFiles.videos.length > 0) {
        mediaFiles.videos.forEach(videoPath => {
            loadMediaFile(videoPath, 'video');
        });
    }
    
    // Display first file if any
    if (uploadedFiles.length > 0) {
        displayMedia(uploadedFiles[0]);
    }
}

// Load individual media file
function loadMediaFile(filepath, type) {
    // Extract filename from path
    const filename = filepath.split('/').pop();
    
    const fileData = {
        file: null,
        url: filepath,
        type: type,
        name: filename,
        isFromFolder: true  // Flag để biết file này từ folder media/
    };
    
    uploadedFiles.push(fileData);
    addToGallery(fileData);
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
