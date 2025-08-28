// Home page specific functionality
document.addEventListener('DOMContentLoaded', () => {
    const fileInput = document.getElementById('file-input');
    const uploadArea = document.getElementById('upload-area');
    const uploadContent = document.getElementById('upload-content');
    const imagePreview = document.getElementById('image-preview');
    const previewImage = document.getElementById('preview-image');
    const loadingState = document.getElementById('loading-state');
    const resultsSection = document.getElementById('results-section');
    const selectFileBtn = document.getElementById('select-file-btn');
    const analyzeBtn = document.getElementById('analyze-btn');
    const removeImageBtn = document.getElementById('remove-image-btn');
    const analyzeAnotherBtn = document.getElementById('analyze-another-btn');
    const downloadReportBtn = document.getElementById('download-report-btn');
    
    // Modal elements
    const adModal = document.getElementById('ad-modal');
    const downloadAdModal = document.getElementById('download-ad-modal');
    const closeDownloadModal = document.getElementById('close-download-modal');
    const generateReportBtn = document.getElementById('generate-report-btn');
    const cancelDownload = document.getElementById('cancel-download');
    
    let selectedFile = null;
    let analysisResult = null;
    
    // File input handling
    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            handleFileSelection(file);
        }
    });
    
    // Drag and drop handling
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('border-blue-400', 'dark:border-blue-500');
    });
    
    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('border-blue-400', 'dark:border-blue-500');
    });
    
    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('border-blue-400', 'dark:border-blue-500');
        
        const file = e.dataTransfer.files[0];
        if (file && file.type.startsWith('image/')) {
            handleFileSelection(file);
        } else {
            showToast('Please select a valid image file', 'error');
        }
    });
    
    // Button event listeners
    selectFileBtn.addEventListener('click', () => fileInput.click());
    uploadArea.addEventListener('click', () => fileInput.click());
    
    analyzeBtn.addEventListener('click', analyzeImage);
    removeImageBtn.addEventListener('click', removeImage);
    analyzeAnotherBtn.addEventListener('click', resetForNewAnalysis);
    downloadReportBtn.addEventListener('click', showDownloadModal);
    
    // Modal event listeners
    closeDownloadModal.addEventListener('click', hideDownloadModal);
    cancelDownload.addEventListener('click', hideDownloadModal);
    generateReportBtn.addEventListener('click', generatePDFReport);
    
    function handleFileSelection(file) {
        // Validate file type
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/bmp', 'image/webp'];
        if (!allowedTypes.includes(file.type)) {
            showToast('Please select a valid image file (PNG, JPG, JPEG, GIF, BMP, WebP)', 'error');
            return;
        }
        
        // Validate file size (16MB limit)
        if (file.size > 16 * 1024 * 1024) {
            showToast('File size must be less than 16MB', 'error');
            return;
        }
        
        selectedFile = file;
        
        // Show preview
        const reader = new FileReader();
        reader.onload = (e) => {
            previewImage.src = e.target.result;
            currentImageUrl = e.target.result;
            showImagePreview();
        };
        reader.readAsDataURL(file);
    }
    
    function showImagePreview() {
        uploadContent.classList.add('hidden');
        imagePreview.classList.remove('hidden');
        resultsSection.classList.add('hidden');
        lucide.createIcons();
    }
    
    function removeImage() {
        selectedFile = null;
        currentImageUrl = null;
        analysisResult = null;
        fileInput.value = '';
        
        uploadContent.classList.remove('hidden');
        imagePreview.classList.add('hidden');
        resultsSection.classList.add('hidden');
        loadingState.classList.add('hidden');
    }
    
    function resetForNewAnalysis() {
        removeImage();
        showToast('Ready for a new analysis', 'info');
    }
    
    async function analyzeImage() {
        if (!selectedFile) {
            showToast('Please select an image first', 'error');
            return;
        }
        
        // Show ad modal
        showAdModal();
        
        // Start countdown
        let countdown = 8;
        const countdownElement = document.getElementById('countdown');
        const countdownInterval = setInterval(() => {
            countdown--;
            if (countdownElement) {
                countdownElement.textContent = countdown;
            }
            
            if (countdown <= 0) {
                clearInterval(countdownInterval);
                hideAdModal();
                performAnalysis();
            }
        }, 1000);
    }
    
    async function performAnalysis() {
        // Show loading state
        imagePreview.classList.add('hidden');
        loadingState.classList.remove('hidden');
        
        try {
            const formData = new FormData();
            formData.append('image', selectedFile);
            
            const response = await fetch('/api/analyze', {
                method: 'POST',
                body: formData
            });
            
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Analysis failed');
            }
            
            analysisResult = await response.json();
            
            // Save to local storage
            saveAnalysisToLocalStorage(analysisResult, currentImageUrl);
            
            // Show results
            displayResults(analysisResult);
            showToast('Analysis completed successfully!', 'success');
            
        } catch (error) {
            console.error('Analysis error:', error);
            showToast(error.message || 'Failed to analyze image', 'error');
            
            // Return to preview state
            loadingState.classList.add('hidden');
            imagePreview.classList.remove('hidden');
        }
    }
    
    function displayResults(result) {
        // Hide loading state
        loadingState.classList.add('hidden');
        
        // Update result badge
        const resultBadge = document.getElementById('result-badge');
        const resultIcon = document.getElementById('result-icon');
        const resultText = document.getElementById('result-text');
        
        const isAIGenerated = result.classification.toLowerCase().includes('ai') || 
                             result.classification.toLowerCase().includes('generated') ||
                             result.classification.toLowerCase().includes('artificial');
        
        if (isAIGenerated) {
            resultBadge.className = 'inline-flex items-center space-x-2 px-6 py-3 rounded-full text-lg font-semibold mb-4 bg-gradient-to-r from-red-500 to-red-600 text-white border border-red-500';
            resultIcon.setAttribute('data-lucide', 'alert-triangle');
            resultText.textContent = result.classification;
        } else {
            resultBadge.className = 'inline-flex items-center space-x-2 px-6 py-3 rounded-full text-lg font-semibold mb-4 bg-gradient-to-r from-green-500 to-green-600 text-white border border-green-500';
            resultIcon.setAttribute('data-lucide', 'check-circle');
            resultText.textContent = result.classification;
        }
        
        // Update confidence score
        const confidencePercentage = document.getElementById('confidence-percentage');
        const confidenceBar = document.getElementById('confidence-bar');
        
        confidencePercentage.textContent = `${result.confidence}%`;
        confidenceBar.style.width = `${result.confidence}%`;
        
        if (isAIGenerated) {
            confidenceBar.className = 'h-3 rounded-full transition-all duration-1000 ease-out bg-gradient-to-r from-red-500 to-red-600';
        } else {
            confidenceBar.className = 'h-3 rounded-full transition-all duration-1000 ease-out bg-gradient-to-r from-green-500 to-green-600';
        }
        
        // Update indicators
        const indicatorsList = document.getElementById('indicators-list');
        indicatorsList.innerHTML = '';
        
        result.indicators.forEach(indicator => {
            const indicatorElement = document.createElement('div');
            indicatorElement.className = `flex items-center justify-between p-3 rounded-lg ${getIndicatorColor(indicator.strength)}`;
            // Create main container div
            const mainDiv = document.createElement('div');
            mainDiv.className = 'flex items-center space-x-2';
            
            // Create icon
            const icon = document.createElement('i');
            icon.setAttribute('data-lucide', getIndicatorIcon(indicator.strength));
            icon.className = 'w-4 h-4';
            
            // Create name span
            const nameSpan = document.createElement('span');
            nameSpan.className = 'text-sm font-medium';
            nameSpan.textContent = indicator.name;
            
            // Create strength span
            const strengthSpan = document.createElement('span');
            strengthSpan.className = 'text-xs px-2 py-1 rounded-full bg-white/50 dark:bg-gray-800/50';
            strengthSpan.textContent = indicator.strength;
            
            // Assemble the DOM structure
            mainDiv.appendChild(icon);
            mainDiv.appendChild(nameSpan);
            indicatorElement.appendChild(mainDiv);
            indicatorElement.appendChild(strengthSpan);
            indicatorsList.appendChild(indicatorElement);
        });
        
        // Update technical details
        document.getElementById('file-name').textContent = result.filename;
        document.getElementById('image-size').textContent = result.imageSize;
        document.getElementById('file-size').textContent = formatFileSize(result.originalSize);
        document.getElementById('processing-time').textContent = `${result.processingTime}s`;
        
        // Show results section
        resultsSection.classList.remove('hidden');
        lucide.createIcons();
        
        // Scroll to results
        resultsSection.scrollIntoView({ behavior: 'smooth' });
    }
    
    function showAdModal() {
        adModal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }
    
    function hideAdModal() {
        adModal.classList.add('hidden');
        document.body.style.overflow = 'unset';
    }
    
    function showDownloadModal() {
        downloadAdModal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }
    
    function hideDownloadModal() {
        downloadAdModal.classList.add('hidden');
        document.body.style.overflow = 'unset';
    }
    
    function generatePDFReport() {
        if (!analysisResult || !currentImageUrl) {
            showToast('No analysis data available', 'error');
            return;
        }
        
        hideDownloadModal();
        
        const isAIGenerated = analysisResult.classification.toLowerCase().includes('ai') || 
                             analysisResult.classification.toLowerCase().includes('generated') ||
                             analysisResult.classification.toLowerCase().includes('artificial');
        
        // Create HTML content for the report
        const reportHTML = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>AI Detection Report</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        @page { 
            size: A4; 
            margin: 15mm; 
        }
        body { 
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
            line-height: 1.3; 
            color: #334155; 
            background: #ffffff;
            font-size: 11px;
        }
        .header {
            background: linear-gradient(135deg, #5bc0be 0%, #4a9a98 100%);
            color: white;
            padding: 15px;
            text-align: center;
            margin-bottom: 15px;
            border-radius: 8px;
        }
        .header h1 { font-size: 1.8em; margin-bottom: 5px; font-weight: 700; }
        .header p { font-size: 0.9em; opacity: 0.9; }
        .container { max-width: 100%; margin: 0; padding: 0; }
        .top-section { 
            display: flex; 
            gap: 15px; 
            margin-bottom: 15px; 
            align-items: flex-start;
            height: 200px;
        }
        .image-container { 
            flex: 1; 
            text-align: center;
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            padding: 10px;
            height: 100%;
        }
        .image-container h3 { font-size: 1em; margin-bottom: 8px; color: #1e293b; }
        .analyzed-image { 
            max-width: 100%; 
            max-height: 130px;
            width: auto;
            height: auto;
            border-radius: 6px; 
            margin-bottom: 8px;
        }
        .classification-container {
            flex: 1;
            height: 100%;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
        }
        .classification-badge {
            padding: 12px 18px;
            border-radius: 25px;
            text-align: center;
            font-weight: 700;
            font-size: 1.1em;
            margin-bottom: 10px;
            ${isAIGenerated ? 
                'background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); color: white; border: 2px solid #dc2626;' : 
                'background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; border: 2px solid #059669;'
            }
        }
        .confidence-section {
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            padding: 12px;
            margin-bottom: 10px;
        }
        .confidence-label { font-weight: 600; margin-bottom: 8px; color: #1e293b; }
        .confidence-bar-container {
            background: #e2e8f0;
            height: 12px;
            border-radius: 6px;
            overflow: hidden;
            margin-bottom: 5px;
        }
        .confidence-bar {
            height: 100%;
            width: ${analysisResult.confidence}%;
            ${isAIGenerated ? 
                'background: linear-gradient(90deg, #ef4444 0%, #dc2626 100%);' : 
                'background: linear-gradient(90deg, #10b981 0%, #059669 100%);'
            }
            transition: width 0.8s ease-out;
        }
        .confidence-text { 
            text-align: center; 
            font-weight: 600; 
            color: #1e293b; 
            font-size: 1.1em;
        }
        .analysis-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 15px;
            margin-bottom: 20px;
        }
        .analysis-section {
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            padding: 12px;
        }
        .section-title {
            font-weight: 700;
            font-size: 1em;
            margin-bottom: 10px;
            color: #1e293b;
            border-bottom: 2px solid #5bc0be;
            padding-bottom: 5px;
        }
        .indicator-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 6px 10px;
            margin-bottom: 5px;
            border-radius: 6px;
            font-size: 0.9em;
        }
        .indicator-strong { background: #fee2e2; border-left: 3px solid #ef4444; }
        .indicator-moderate { background: #fef3c7; border-left: 3px solid #f59e0b; }
        .indicator-weak { background: #dbeafe; border-left: 3px solid #3b82f6; }
        .detail-row {
            display: flex;
            justify-content: space-between;
            padding: 4px 0;
            border-bottom: 1px solid #e2e8f0;
            font-size: 0.9em;
        }
        .detail-row:last-child { border-bottom: none; }
        .detail-label { color: #64748b; }
        .detail-value { font-weight: 600; color: #1e293b; }
        .footer-section {
            background: #f1f5f9;
            border: 1px solid #cbd5e1;
            border-radius: 8px;
            padding: 15px;
            margin-top: 20px;
        }
        .footer-title {
            font-weight: 700;
            color: #1e293b;
            margin-bottom: 8px;
            font-size: 1em;
        }
        .footer-text {
            color: #64748b;
            font-size: 0.85em;
            line-height: 1.4;
        }
        .methodology-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 10px;
            margin: 15px 0;
        }
        .methodology-item {
            background: white;
            border: 1px solid #e2e8f0;
            border-radius: 6px;
            padding: 8px;
            text-align: center;
            font-size: 0.8em;
        }
        .methodology-item strong { color: #5bc0be; }
        ${isAIGenerated ? `
            .ai-warning {
                background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%);
                border: 2px solid #ef4444;
                border-radius: 8px;
                padding: 12px;
                margin: 15px 0;
                text-align: center;
            }
            .ai-warning-title {
                color: #dc2626;
                font-weight: 700;
                font-size: 1.1em;
                margin-bottom: 5px;
            }
            .ai-warning-text {
                color: #991b1b;
                font-size: 0.9em;
            }
        ` : ''}
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>AI Detection Analysis Report</h1>
            <p>Professional Image Authentication • Generated ${new Date().toLocaleDateString()}</p>
        </div>

        <div class="top-section">
            <div class="image-container">
                <h3>Analyzed Image</h3>
                <img src="${currentImageUrl}" alt="Analyzed Image" class="analyzed-image">
                <div style="margin-top: 8px; font-size: 0.8em; color: #64748b;">
                    ${analysisResult.filename}
                </div>
            </div>
            
            <div class="classification-container">
                <div class="classification-badge">
                    ${analysisResult.classification}
                </div>
                
                <div class="confidence-section">
                    <div class="confidence-label">Confidence Score</div>
                    <div class="confidence-bar-container">
                        <div class="confidence-bar"></div>
                    </div>
                    <div class="confidence-text">${analysisResult.confidence}%</div>
                </div>
            </div>
        </div>

        ${isAIGenerated ? `
            <div class="ai-warning">
                <div class="ai-warning-title">⚠️ AI-Generated Content Detected</div>
                <div class="ai-warning-text">
                    This image has been classified as artificially generated. Please verify authenticity before use in critical applications.
                </div>
            </div>
        ` : ''}

        <div class="analysis-grid">
            <div class="analysis-section">
                <div class="section-title">🔍 Detection Indicators</div>
                ${analysisResult.indicators.map(indicator => `
                    <div class="indicator-item indicator-${indicator.strength.toLowerCase()}">
                        <span>${indicator.name}</span>
                        <strong>${indicator.strength}</strong>
                    </div>
                `).join('')}
            </div>
            
            <div class="analysis-section">
                <div class="section-title">📊 Technical Details</div>
                <div class="detail-row">
                    <span class="detail-label">File Name:</span>
                    <span class="detail-value">${analysisResult.filename}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Image Dimensions:</span>
                    <span class="detail-value">${analysisResult.imageSize}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">File Size:</span>
                    <span class="detail-value">${formatFileSize(analysisResult.originalSize)}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Processing Time:</span>
                    <span class="detail-value">${analysisResult.processingTime}s</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Analysis Date:</span>
                    <span class="detail-value">${new Date().toLocaleDateString()}</span>
                </div>
            </div>
        </div>

        <div class="footer-section">
            <div class="footer-title">🔬 Analysis Methodology</div>
            <div class="methodology-grid">
                <div class="methodology-item">
                    <strong>Deep Learning</strong><br>
                    ResNet50 CNN Analysis
                </div>
                <div class="methodology-item">
                    <strong>Texture Analysis</strong><br>
                    Pattern Recognition
                </div>
                <div class="methodology-item">
                    <strong>Frequency Domain</strong><br>
                    Spectral Analysis
                </div>
                <div class="methodology-item">
                    <strong>Compression</strong><br>
                    Forensics Analysis
                </div>
                <div class="methodology-item">
                    <strong>Statistical</strong><br>
                    Pattern Detection
                </div>
                <div class="methodology-item">
                    <strong>Edge Detection</strong><br>
                    Boundary Analysis
                </div>
            </div>
            <div class="footer-text">
                This analysis combines multiple advanced algorithms including transfer learning with ResNet50,
                traditional computer vision techniques, and forensic analysis methods to achieve 96.8% accuracy
                in AI-generated image detection. Results are based on current algorithmic capabilities and should
                be used as guidance alongside human judgment for critical applications.
            </div>
        </div>

        <div class="footer-section">
            <div class="footer-title">📋 Important Disclaimer</div>
            <div class="footer-text">
                This report is generated by automated AI detection algorithms and should be used for informational
                purposes. While our system achieves high accuracy (96.8%), no detection system is 100% perfect.
                For critical applications, additional verification methods should be employed. This analysis was
                performed using advanced machine learning models including ResNet50 transfer learning and
                multiple computer vision forensics algorithms.
            </div>
        </div>
    </div>
</body>
</html>`;
        
        // Create blob and download
        const blob = new Blob([reportHTML], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        
        // Create temporary link and trigger download
        const link = document.createElement('a');
        link.href = url;
        link.download = `AI_Detection_Report_${analysisResult.filename}_${new Date().toISOString().split('T')[0]}.html`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        // Clean up
        URL.revokeObjectURL(url);
        
        showToast('Report downloaded successfully! You can print it as PDF from your browser.', 'success');
    }
});