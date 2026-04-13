import React, { useState, useRef, useEffect } from 'react';
import './Q3_KYCDebug.css';

/**
 * Q3: KYC Screen Freezes on Tier-2 Devices
 * 
 * Problem: Works on test device, freezes after photo capture in tier-2 cities
 * 
 * Hypothesis (in order of likelihood):
 * 1. Memory leak in image processing (large image on low RAM)
 * 2. Blocking main thread during upload
 * 3. Device-specific/OS version edge case
 * 
 * This component demonstrates how to handle each issue
 */

/**
 * Utility: Image compression
 * BEFORE SHIPPING: Test on low-end devices (2GB RAM)
 */
const compressImage = async (base64String, maxWidth = 1024, maxHeight = 1024, quality = 0.7) => {
  return new Promise((resolve, reject) => {
    try {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        // Calculate new dimensions
        if (width > height) {
          if (width > maxWidth) {
            height *= maxWidth / width;
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width *= maxHeight / height;
            height = maxHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        // Convert to compressed blob
        canvas.toBlob(
          (blob) => {
            const compressedBase64 = URL.createObjectURL(blob);
            resolve({
              base64: compressedBase64,
              size: blob.size,
              originalSize: base64String.length,
            });
            // IMPORTANT: Clean up canvas and image references
            canvas.width = 0;
            canvas.height = 0;
            img.src = '';
          },
          'image/jpeg',
          quality
        );
      };
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = base64String;
    } catch (error) {
      reject(error);
    }
  });
};

/**
 * Utility: Simulate network request with timeout handling
 * For real app: Use proper network library with retry logic
 */
const uploadImageAsync = async (imageBase64, timeout = 30000) => {
  return new Promise((resolve, reject) => {
    // Simulate API call with timeout
    const timer = setTimeout(() => {
      reject(new Error('Upload timeout - network too slow'));
    }, timeout);

    setTimeout(() => {
      clearTimeout(timer);
      // Mock successful upload
      console.log('Image uploaded successfully');
      resolve({ success: true, uploadedAt: new Date().toISOString() });
    }, 2000); // Simulate 2s upload
  });
};

/**
 * Performance monitoring utility
 * IMPORTANT: Monitor memory and frame rate before shipping
 */
const usePerformanceMonitor = () => {
  const [metrics, setMetrics] = useState({ fps: 0, memory: 0, lag: false });
  const frameCountRef = useRef(0);
  const lastTimeRef = useRef(Date.now());

  useEffect(() => {
    let animationFrameId;

    const measureFrame = () => {
      frameCountRef.current++;
      const now = Date.now();

      // Calculate FPS every second
      if (now - lastTimeRef.current >= 1000) {
        const fps = frameCountRef.current;
        setMetrics((prev) => ({
          ...prev,
          fps,
          lag: fps < 30, // Lag if FPS drops below 30
        }));
        frameCountRef.current = 0;
        lastTimeRef.current = now;
      }

      // Check memory (if available)
      if (performance.memory) {
        setMetrics((prev) => ({
          ...prev,
          memory: Math.round(performance.memory.usedJSHeapSize / 1048576), // Convert to MB
        }));
      }

      animationFrameId = requestAnimationFrame(measureFrame);
    };

    animationFrameId = requestAnimationFrame(measureFrame);

    return () => cancelAnimationFrame(animationFrameId);
  }, []);

  return metrics;
};

/**
 * Main KYC Screen Component
 * Demonstrates best practices for:
 * - Memory-efficient image handling
 * - Non-blocking uploads
 * - Error handling with user feedback
 * - Performance monitoring
 */
const KYCScreen = () => {
  const [image, setImage] = useState(null);
  const [compressedImage, setCompressedImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [deviceInfo, setDeviceInfo] = useState({ os: '', memory: '' });
  const fileInputRef = useRef(null);
  const metrics = usePerformanceMonitor();

  // Collect device info for debugging (Hypothesis 3)
  useEffect(() => {
    const ua = navigator.userAgent;
    let os = 'Unknown';
    if (/Android/.test(ua)) os = 'Android';
    else if (/iPhone|iPad|iPod/.test(ua)) os = 'iOS';
    else if (/Windows/.test(ua)) os = 'Windows';
    else if (/Mac/.test(ua)) os = 'macOS';

    setDeviceInfo({
      os,
      memory: performance.memory
        ? `${Math.round(performance.memory.jsHeapSizeLimit / 1048576)}MB`
        : 'Unknown',
    });
  }, []);

  /**
   * Handle photo capture
   * HYPOTHESIS 1: Compress immediately to prevent memory leak
   */
  const handlePhotoCapture = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError(null);
    setLoading(true);

    try {
      // Read file as base64
      const reader = new FileReader();
      reader.onload = async (e) => {
        const base64String = e.target?.result;

        // CRITICAL: Compress immediately
        // Without this, large images stay in memory and freeze low-end devices
        const compressed = await compressImage(base64String, 1024, 1024, 0.7);

        console.log(
          `Image compressed: ${Math.round(compressed.originalSize / 1024)}KB → ${Math.round(compressed.size / 1024)}KB`
        );

        // Set compressed image, release original
        setCompressedImage(compressed);
        setImage(file.name);
        setLoading(false);
      };

      reader.onerror = () => {
        setError('Failed to read image. Please try again.');
        setLoading(false);
      };

      reader.readAsDataURL(file);
    } catch (err) {
      setError(`Error processing image: ${err.message}`);
      setLoading(false);
    }
  };

  /**
   * Handle upload
   * HYPOTHESIS 2: Use non-blocking upload to prevent main thread freeze
   */
  const handleUpload = async () => {
    if (!compressedImage) {
      setError('No image selected');
      return;
    }

    setUploading(true);
    setError(null);
    setUploadProgress(0);

    try {
      // Simulate progress updates
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => Math.min(prev + Math.random() * 30, 90));
      }, 300);

      // Upload on non-blocking thread (using setTimeout to yield to browser)
      const result = await new Promise((resolve, reject) => {
        setTimeout(async () => {
          try {
            const uploadResult = await uploadImageAsync(compressedImage.base64, 30000);
            resolve(uploadResult);
          } catch (err) {
            reject(err);
          }
        }, 0); // Yield control back to browser
      });

      clearInterval(progressInterval);
      setUploadProgress(100);

      setUploading(false);
      setError(null);
      alert('KYC verification successful!');

      // Reset form
      setTimeout(() => {
        setImage(null);
        setCompressedImage(null);
        setUploadProgress(0);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }, 1000);
    } catch (err) {
      setError(`Upload failed: ${err.message}`);
      setUploading(false);
      setUploadProgress(0);
    }
  };

  return (
    <div className="kyc-container">
      <div className="kyc-card">
        <header className="kyc-header">
          <h1>KYC Verification</h1>
          <p className="subtitle">Upload a clear photo of your ID</p>
        </header>

        {/* Device Info for Debugging */}
        {process.env.NODE_ENV === 'development' && (
          <div className="debug-panel">
            <p>
              <strong>Device:</strong> {deviceInfo.os} | <strong>Memory:</strong> {deviceInfo.memory} |
              <strong>FPS:</strong> {metrics.fps} {metrics.lag && <span className="lag-warning">⚠️ LAG</span>}
            </p>
          </div>
        )}

        {/* Image Upload */}
        <div className="upload-section">
          <div className="upload-box">
            {!image && !compressedImage && (
              <>
                <svg className="upload-icon" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <p>Tap to take a photo</p>
              </>
            )}

            {compressedImage && (
              <div className="image-preview-container">
                <img
                  src={compressedImage.base64}
                  alt="KYC"
                  className="image-preview"
                />
                <p className="file-name">{image}</p>
                <p className="file-size">
                  {Math.round(compressedImage.size / 1024)}KB (compressed)
                </p>
              </div>
            )}

            {loading && <div className="loader">Processing...</div>}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handlePhotoCapture}
              className="file-input"
              disabled={loading || uploading}
            />
          </div>
        </div>

        {/* Error Message */}
        {error && <div className="error-banner">{error}</div>}

        {/* Upload Progress */}
        {uploading && (
          <div className="progress-section">
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${uploadProgress}%` }} />
            </div>
            <p className="progress-text">{Math.round(uploadProgress)}% uploaded</p>
          </div>
        )}

        {/* Form Details */}
        {compressedImage && !uploading && (
          <div className="form-details">
            <div className="form-group">
              <label>Full Name</label>
              <input type="text" placeholder="Enter your name" />
            </div>

            <div className="form-group">
              <label>ID Type</label>
              <select>
                <option>Aadhar</option>
                <option>PAN</option>
                <option>Passport</option>
              </select>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="kyc-actions">
          <button
            className={`btn btn-secondary ${!compressedImage ? 'btn-disabled' : ''}`}
            onClick={() => {
              setImage(null);
              setCompressedImage(null);
              if (fileInputRef.current) fileInputRef.current.value = '';
            }}
            disabled={loading || uploading || !compressedImage}
          >
            Retake Photo
          </button>

          <button
            className={`btn btn-primary ${!compressedImage ? 'btn-disabled' : ''}`}
            onClick={handleUpload}
            disabled={loading || uploading || !compressedImage}
          >
            {uploading ? 'Uploading...' : 'Submit KYC'}
          </button>
        </div>

        {/* Help Text */}
        <div className="help-text">
          <p>
            ℹ️ If you experience freezing, try:
            <br />
            • Ensure good lighting
            <br />
            • Use a 2-4MB image (we'll compress it)
            <br />
            • Close other apps to free up memory
            <br />
            • Update your phone's OS if on old version
          </p>
        </div>
      </div>
    </div>
  );
};

export default KYCScreen;
