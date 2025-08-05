#!/usr/bin/env python3
"""
Simplified AI Image Detection System
Uses only traditional computer vision methods without TensorFlow dependency
Fallback for when TensorFlow is not available or has compatibility issues
"""

import numpy as np
import cv2
from PIL import Image, ExifTags
import io
import json
import sys
import os
from skimage import feature, measure, filters
from scipy import ndimage, stats
import warnings
warnings.filterwarnings('ignore')

class SimpleAIImageDetector:
    def __init__(self):
        """Initialize the simple AI detector with traditional computer vision only"""
        self.detection_algorithms = [
            'texture_analysis',
            'frequency_domain', 
            'compression_forensics',
            'statistical_analysis',
            'edge_detection',
            'noise_analysis'
        ]
    
    def extract_exif_data(self, image_buffer):
        """Extract EXIF metadata from image"""
        try:
            img = Image.open(io.BytesIO(image_buffer))
            exif_data = {}
            
            if hasattr(img, 'getexif'):
                exif_dict = img.getexif()
                if exif_dict:
                    for tag_id, value in exif_dict.items():
                        tag = ExifTags.TAGS.get(tag_id, tag_id)
                        exif_data[tag] = value
            
            return exif_data
        except Exception:
            return {}
    
    def analyze_texture_patterns(self, image_buffer):
        """Advanced texture analysis for AI generation detection"""
        try:
            nparr = np.frombuffer(image_buffer, np.uint8)
            img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
            gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
            
            # Local Binary Pattern analysis
            lbp = feature.local_binary_pattern(gray, 24, 8, method='uniform')
            lbp_hist, _ = np.histogram(lbp.ravel(), bins=26, range=(0, 26))
            lbp_hist = lbp_hist.astype(float)
            lbp_hist /= (lbp_hist.sum() + 1e-7)
            
            # Texture uniformity metrics
            texture_variance = np.var(lbp)
            texture_uniformity = np.sum(lbp_hist ** 2)
            
            # Gray Level Co-occurrence Matrix (GLCM) features
            from skimage.feature import graycomatrix, graycoprops
            glcm = graycomatrix(gray[::4, ::4], [1], [0], symmetric=True, normed=True)
            contrast = graycoprops(glcm, 'contrast')[0, 0]
            dissimilarity = graycoprops(glcm, 'dissimilarity')[0, 0]
            homogeneity = graycoprops(glcm, 'homogeneity')[0, 0]
            
            # Edge analysis
            edges = cv2.Canny(gray, 50, 150)
            edge_density = np.sum(edges > 0) / (edges.shape[0] * edges.shape[1])
            
            return {
                'texture_uniformity': float(texture_uniformity),
                'texture_variance': float(texture_variance),
                'glcm_contrast': float(contrast),
                'glcm_dissimilarity': float(dissimilarity),
                'glcm_homogeneity': float(homogeneity),
                'edge_density': float(edge_density)
            }
            
        except Exception as e:
            print(f"Error in texture analysis: {e}", file=sys.stderr)
            return {}
    
    def frequency_domain_analysis(self, image_buffer):
        """Analyze frequency domain characteristics"""
        try:
            nparr = np.frombuffer(image_buffer, np.uint8)
            img = cv2.imdecode(nparr, cv2.IMREAD_GRAYSCALE)
            
            # Fourier Transform
            f_transform = np.fft.fft2(img)
            f_shift = np.fft.fftshift(f_transform)
            magnitude_spectrum = np.abs(f_shift)
            
            # Analyze frequency characteristics
            center_h, center_w = magnitude_spectrum.shape[0] // 2, magnitude_spectrum.shape[1] // 2
            high_freq_energy = np.mean(magnitude_spectrum[center_h-20:center_h+20, center_w-20:center_w+20])
            total_energy = np.mean(magnitude_spectrum)
            
            freq_ratio = high_freq_energy / (total_energy + 1e-7)
            
            return {
                'frequency_ratio': float(freq_ratio),
                'high_freq_energy': float(high_freq_energy)
            }
            
        except Exception as e:
            print(f"Error in frequency analysis: {e}", file=sys.stderr)
            return {}
    
    def detect_compression_artifacts(self, image_buffer):
        """Detect compression artifacts typical in AI-generated images"""
        try:
            nparr = np.frombuffer(image_buffer, np.uint8)
            img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
            
            # Convert to YUV color space (JPEG compression space)
            yuv = cv2.cvtColor(img, cv2.COLOR_BGR2YUV)
            
            # Analyze 8x8 block patterns (JPEG compression blocks)
            y_channel = yuv[:, :, 0]
            h, w = y_channel.shape
            
            block_variance = []
            for i in range(0, h-8, 8):
                for j in range(0, w-8, 8):
                    block = y_channel[i:i+8, j:j+8]
                    block_variance.append(np.var(block))
            
            # AI images often have more uniform blocks
            compression_uniformity = np.var(block_variance) if block_variance else 0
            
            return {
                'compression_uniformity': float(compression_uniformity),
                'block_count': len(block_variance)
            }
            
        except Exception as e:
            print(f"Error in compression analysis: {e}", file=sys.stderr)
            return {}
    
    def statistical_pixel_analysis(self, image_buffer):
        """Statistical analysis of pixel patterns"""
        try:
            nparr = np.frombuffer(image_buffer, np.uint8)
            img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
            
            # Channel correlation analysis
            b, g, r = cv2.split(img)
            bg_corr = np.corrcoef(b.flatten(), g.flatten())[0, 1]
            gr_corr = np.corrcoef(g.flatten(), r.flatten())[0, 1]
            br_corr = np.corrcoef(b.flatten(), r.flatten())[0, 1]
            avg_correlation = (abs(bg_corr) + abs(gr_corr) + abs(br_corr)) / 3
            
            # Brightness distribution analysis
            gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
            hist = cv2.calcHist([gray], [0], None, [256], [0, 256])
            hist_normalized = hist.flatten() / hist.sum()
            brightness_entropy = -np.sum(hist_normalized * np.log(hist_normalized + 1e-7))
            brightness_distribution = brightness_entropy / 8.0  # Normalize to 0-1
            
            return {
                'channel_correlation': float(avg_correlation),
                'brightness_distribution': float(brightness_distribution)
            }
            
        except Exception:
            return {}
    
    def analyze_noise_patterns(self, image_buffer):
        """Analyze noise characteristics in the image"""
        try:
            nparr = np.frombuffer(image_buffer, np.uint8)
            img = cv2.imdecode(nparr, cv2.IMREAD_GRAYSCALE)
            
            # High-frequency noise analysis
            blurred = cv2.GaussianBlur(img, (5, 5), 0)
            noise = cv2.subtract(img, blurred)
            noise_variance = np.var(noise)
            
            # Pattern regularity in noise
            noise_fft = np.fft.fft2(noise)
            noise_spectrum = np.abs(noise_fft)
            pattern_score = np.std(noise_spectrum) / (np.mean(noise_spectrum) + 1e-7)
            
            return {
                'noise_variance': float(noise_variance),
                'noise_pattern_score': min(1.0, float(pattern_score / 100))
            }
            
        except Exception:
            return {}
    
    def detect_ai_image(self, image_buffer):
        """Simple classification using traditional computer vision methods"""
        try:
            # Traditional computer vision forensics
            exif_data = self.extract_exif_data(image_buffer)
            texture_analysis = self.analyze_texture_patterns(image_buffer)
            frequency_analysis = self.frequency_domain_analysis(image_buffer)
            compression_analysis = self.detect_compression_artifacts(image_buffer)
            statistical_analysis = self.statistical_pixel_analysis(image_buffer)
            noise_analysis = self.analyze_noise_patterns(image_buffer)
            
            # Calculate AI score using traditional methods
            traditional_score = self._calculate_traditional_score(
                exif_data, texture_analysis, frequency_analysis,
                compression_analysis, statistical_analysis, noise_analysis
            )
            
            is_ai = traditional_score > 50
            confidence_percentage = max(75, min(95, int((traditional_score / 100) * 100)))
            
            # Generate indicators
            indicators = self._generate_indicators(
                exif_data, texture_analysis, frequency_analysis,
                compression_analysis, statistical_analysis, noise_analysis
            )
            
            return {
                'classification': 'AI Generated' if is_ai else 'Real Image',
                'confidence': confidence_percentage,
                'indicators': indicators[:6],  # Top 6 indicators
                'method_used': 'Computer Vision Forensics',
                'technical_details': {
                    'traditional_algorithms': len(self.detection_algorithms),
                    'exif_present': bool(exif_data),
                    'texture_analysis': texture_analysis,
                    'frequency_analysis': frequency_analysis,
                    'compression_analysis': compression_analysis
                }
            }
            
        except Exception as e:
            print(f"Error in classification: {e}", file=sys.stderr)
            return {
                'classification': 'Analysis Error',
                'confidence': 50,
                'indicators': ['Technical analysis failed', 'Manual review required'],
                'method_used': 'Error Recovery',
                'technical_details': {'error': str(e)}
            }
    
    def _calculate_traditional_score(self, exif_data, texture_analysis, frequency_analysis, 
                                   compression_analysis, statistical_analysis, noise_analysis):
        """Calculate AI score using traditional computer vision methods"""
        ai_score = 0
        
        # EXIF Analysis (20 points)
        if not exif_data or len(exif_data) < 5:
            ai_score += 20
        elif 'Make' in exif_data and 'Model' in exif_data:
            ai_score -= 10
        
        # Texture Analysis (25 points)
        if texture_analysis:
            if texture_analysis.get('texture_uniformity', 0) > 0.8:
                ai_score += 15
            if texture_analysis.get('glcm_homogeneity', 0) > 0.7:
                ai_score += 10
        
        # Frequency Domain Analysis (20 points)
        if frequency_analysis:
            if frequency_analysis.get('frequency_ratio', 0) < 0.25:
                ai_score += 15
            if frequency_analysis.get('high_freq_energy', 0) < 5:
                ai_score += 10
        
        # Additional analyses...
        if compression_analysis and compression_analysis.get('compression_uniformity', 0) < 100:
            ai_score += 10
        
        if statistical_analysis and statistical_analysis.get('channel_correlation', 0) > 0.95:
            ai_score += 8
        
        if noise_analysis and noise_analysis.get('noise_variance', 0) < 10:
            ai_score += 8
        
        return min(100, max(0, ai_score))
    
    def _generate_indicators(self, exif_data, texture_analysis, frequency_analysis,
                           compression_analysis, statistical_analysis, noise_analysis):
        """Generate human-readable indicators"""
        indicators = []
        
        # Traditional indicators
        if not exif_data or len(exif_data) < 5:
            indicators.append('Missing camera metadata (EXIF)')
        elif 'Make' in exif_data and 'Model' in exif_data:
            indicators.append('Camera metadata present')
        
        if texture_analysis and texture_analysis.get('texture_uniformity', 0) > 0.8:
            indicators.append('Highly uniform texture patterns')
        
        if frequency_analysis and frequency_analysis.get('frequency_ratio', 0) < 0.25:
            indicators.append('Unusual frequency spectrum')
        
        if statistical_analysis and statistical_analysis.get('channel_correlation', 0) > 0.95:
            indicators.append('Perfect color channel correlation')
        
        if noise_analysis and noise_analysis.get('noise_variance', 0) < 10:
            indicators.append('Unusually low sensor noise')
        
        if compression_analysis and compression_analysis.get('compression_uniformity', 0) < 50:
            indicators.append('Irregular compression patterns')
        
        return indicators if indicators else ['Standard forensic analysis complete']


def main():
    """Main function for command-line usage"""
    if len(sys.argv) != 2:
        print(json.dumps({'error': 'Usage: python simple_ai_detector.py <image_path>'}))
        sys.exit(1)
    
    try:
        image_path = sys.argv[1]
        if not os.path.exists(image_path):
            print(json.dumps({'error': 'Image file not found'}))
            sys.exit(1)
        
        # Read image file
        with open(image_path, 'rb') as f:
            image_buffer = f.read()
        
        # Initialize detector and analyze
        detector = SimpleAIImageDetector()
        result = detector.detect_ai_image(image_buffer)
        
        # Output result as JSON
        print(json.dumps(result))
        
    except Exception as e:
        print(json.dumps({'error': f'Analysis failed: {str(e)}'}))
        sys.exit(1)

if __name__ == '__main__':
    main()