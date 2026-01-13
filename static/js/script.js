// Global variables
let cameraStream = null;
const video = document.getElementById('video');
const fileInput = document.getElementById('fileInput');
const uploadArea = document.getElementById('uploadArea');
const previewImg = document.getElementById('previewImg');
const uploadForm = document.getElementById('uploadForm');
const resultSection = document.getElementById('resultSection');
const resultBox = document.getElementById('resultBox');
const resultLabel = document.getElementById('resultLabel');
const resultConfidence = document.getElementById('resultConfidence');
const resultIcon = document.getElementById('resultIcon');
const confidenceFill = document.getElementById('confidenceFill');
const uploadLoading = document.getElementById('uploadLoading');
const cameraLoading = document.getElementById('cameraLoading');
const captureBtn = document.getElementById('captureBtn');

// Section elements
const selectionScreen = document.getElementById('selectionScreen');
const uploadSection = document.getElementById('uploadSection');
const cameraSection = document.getElementById('cameraSection');

// Navigation functions
function showUploadSection() {
    if (selectionScreen) selectionScreen.style.display = 'none';
    if (cameraSection) cameraSection.style.display = 'none';
    if (uploadSection) uploadSection.style.display = 'flex';
    // Hide result section when switching
    if (resultSection) resultSection.classList.remove('show');
}

function showCameraSection() {
    if (selectionScreen) selectionScreen.style.display = 'none';
    if (uploadSection) uploadSection.style.display = 'none';
    if (cameraSection) cameraSection.style.display = 'flex';
    // Hide result section when switching
    if (resultSection) resultSection.classList.remove('show');
}

function backToSelection() {
    // Close camera if open
    if (cameraStream) {
        closeCamera();
    }
    
    // Reset upload form
    if (uploadForm) {
        uploadForm.reset();
        if (previewImg) {
            previewImg.src = '';
            previewImg.classList.remove('show');
        }
    }
    
    // Hide sections
    if (uploadSection) uploadSection.style.display = 'none';
    if (cameraSection) cameraSection.style.display = 'none';
    if (selectionScreen) selectionScreen.style.display = 'flex';
    
    // Hide result section
    if (resultSection) resultSection.classList.remove('show');
    
    // Hide loading
    if (uploadLoading) uploadLoading.classList.remove('show');
    if (cameraLoading) cameraLoading.classList.remove('show');
}

// File input preview
if (fileInput) {
    fileInput.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                previewImg.src = e.target.result;
                previewImg.classList.add('show');
            };
            reader.readAsDataURL(file);
        }
    });
}

// Drag and drop functionality
if (uploadArea) {
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('dragover');
    });

    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('dragover');
    });

    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            fileInput.files = files;
            const reader = new FileReader();
            reader.onload = function(e) {
                previewImg.src = e.target.result;
                previewImg.classList.add('show');
            };
            reader.readAsDataURL(files[0]);
        }
    });
}

// Form submission
if (uploadForm) {
    uploadForm.addEventListener('submit', function(e) {
        uploadLoading.classList.add('show');
    });
}

// Camera functions
function startCamera() {
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } })
        .then(stream => {
            cameraStream = stream;
            if (video) video.srcObject = stream;
            if (captureBtn) captureBtn.style.display = 'block';
        })
        .catch(err => {
            alert("Không thể truy cập camera. Vui lòng kiểm tra quyền truy cập.");
            console.error(err);
        });
}

function closeCamera() {
    if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
        if (video) video.srcObject = null;
        cameraStream = null;
        if (captureBtn) captureBtn.style.display = 'none';
    }
}

function captureAndAnalyze() {
    if (!cameraStream) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0);

    canvas.toBlob(function(blob) {
        const formData = new FormData();
        formData.append('image', blob, 'capture.jpg');

        cameraLoading.classList.add('show');

        fetch('/', {
            method: 'POST',
            body: formData
        })
        .then(response => response.text())
        .then(html => {
            cameraLoading.classList.remove('show');
            // Reload page to show result from server
            window.location.reload();
        })
        .catch(err => {
            console.error(err);
            cameraLoading.classList.remove('show');
            alert('Có lỗi xảy ra khi phân tích hình ảnh');
        });
    });
}

// Show result function
function showResult(label, confidence) {
    if (!resultSection) return;
    
    resultSection.classList.add('show');
    
    // Handle confidence: if < 1, treat as decimal (0-1), else as percentage
    let confValue = confidence;
    if (confidence < 1) {
        confValue = Math.round(confidence * 100);
    } else {
        confValue = Math.round(confidence);
    }
    
    const isViolence = label.toLowerCase().includes('violence') || 
                      label.toLowerCase().includes('bạo lực') ||
                      label.toLowerCase().includes('violent');
    
    if (isViolence) {
        resultBox.className = 'result-box violence';
        resultIcon.textContent = '⚠️';
        resultLabel.textContent = '⚠️ Phát Hiện Hành Vi Bạo Lực';
    } else {
        resultBox.className = 'result-box non-violence';
        resultIcon.textContent = '✅';
        resultLabel.textContent = '✅ Không Có Hành Vi Bạo Lực';
    }
    
    resultConfidence.textContent = `Độ tin cậy: ${confValue}%`;
    confidenceFill.style.width = confValue + '%';
    confidenceFill.textContent = confValue + '%';
}
