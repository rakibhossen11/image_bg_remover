import { useState } from 'react';
import { Alert } from 'react-native';

const API_BASE_URL = 'http://192.168.0.118:5000'; // Use your actual IP

export const useBackgroundRemoval = (setProcessedImage) => {
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState('');

  const removeBackground = async (imageUri) => {
  console.log('🔄 Starting background removal process...');
  console.log('Image URI:', imageUri);
  
  setLoading(true);
  setProgress(0);
  setCurrentStep('Preparing image...');

  try {
    // Step 1: Verify the image file exists and is accessible
    setCurrentStep('Checking image...');
    setProgress(10);
    
    const fileInfo = await getFileInfo(imageUri);
    console.log('📁 File info:', fileInfo);

    // Step 2: Test server connection
    setCurrentStep('Connecting to server...');
    setProgress(20);
    
    console.log('Testing connection to server...');
    const testResponse = await fetch(`${API_BASE_URL}/test`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ test: 'connection' }),
    });
    
    if (!testResponse.ok) {
      throw new Error('Server is not responding');
    }
    
    const testResult = await testResponse.json();
    console.log('Server test response:', testResult);

    // Step 3: Prepare FormData
    setCurrentStep('Preparing upload...');
    setProgress(30);

    const formData = new FormData();
    
    // Extract filename and type more reliably
    let filename = 'photo.jpg';
    let mimeType = 'image/jpeg';
    
    if (imageUri) {
      const uriParts = imageUri.split('/');
      filename = uriParts[uriParts.length - 1] || 'photo.jpg';
      
      // Handle different file types
      const fileExtension = filename.split('.').pop()?.toLowerCase() || 'jpg';
      mimeType = getMimeType(fileExtension);
    }

    console.log('📁 File details:', { 
      filename, 
      mimeType,
      uri: imageUri 
    });

    // Create file object - IMPORTANT for React Native
    const fileObject = {
      uri: imageUri,
      type: mimeType,
      name: filename,
    };

    // Append to FormData
    formData.append('image', fileObject);

    // Step 4: Send request
    console.log('📤 Sending FormData to server...');
    setCurrentStep('Uploading image...');
    setProgress(50);

    const response = await fetch(`${API_BASE_URL}/remove-background`, {
      method: 'POST',
      body: formData,
      headers: {
        'Accept': 'application/json',
      },
    });

    console.log('📥 Response status:', response.status);

    if (!response.ok) {
      let errorText;
      try {
        errorText = await response.text();
      } catch (e) {
        errorText = 'Could not read error response';
      }
      
      console.error('❌ Server error:', {
        status: response.status,
        statusText: response.statusText,
        error: errorText
      });
      
      throw new Error(`Server error: ${response.status} - ${response.statusText}`);
    }

    const result = await response.json();
    console.log('✅ Server response:', result);

    if (result.success && result.processed_image) {
      setProgress(100);
      setCurrentStep('Complete!');
      
      const processedImageUri = `data:image/png;base64,${result.processed_image}`;
      setProcessedImage(processedImageUri);
      
      console.log('🎉 Background removal successful!');
      return processedImageUri;
    } else {
      throw new Error(result.error || 'Background removal failed - no image returned');
    }

  } catch (error) {
    console.error('❌ Background removal error:', error);
    Alert.alert(
      'Processing Failed',
      error.message || 'Failed to process image. Please check your connection and try again.'
    );
    throw error;
  } finally {
    setLoading(false);
    setTimeout(() => {
      setProgress(0);
      setCurrentStep('');
    }, 1000);
  }
};

// Helper function to get MIME type
const getMimeType = (extension) => {
  const mimeTypes = {
    'jpg': 'image/jpeg',
    'jpeg': 'image/jpeg',
    'png': 'image/png',
    'gif': 'image/gif',
    'webp': 'image/webp',
    'bmp': 'image/bmp',
  };
  return mimeTypes[extension] || 'image/jpeg';
};

// Helper function to get file info (for React Native)
const getFileInfo = async (uri) => {
  try {
    // For React Native, you might need to use a library like react-native-fs
    // This is a basic implementation
    const response = await fetch(uri);
    return {
      exists: response.ok,
      size: response.headers.get('content-length'),
      type: response.headers.get('content-type'),
    };
  } catch (error) {
    console.log('File info error:', error);
    return { exists: false, error: error.message };
  }
};

  return {
    removeBackground,
    loading,
    progress,
    currentStep,
  };
};

// import { useState } from 'react';
// import { Alert, Platform } from 'react-native';

// const API_BASE_URL = 'http://192.168.0.118:5000'; // Use your computer's IP

// export const useBackgroundRemoval = (setProcessedImage) => {
//   const [loading, setLoading] = useState(false);
//   const [progress, setProgress] = useState(0);
//   const [currentStep, setCurrentStep] = useState('');

//   const removeBackground = async (imageUri) => {
//     setLoading(true);
//     setProgress(0);
//     setCurrentStep('Preparing image...');

//     try {
//       // Fix for React Native FormData
//       const formData = new FormData();
      
//       // Extract filename from URI - handle different URI formats
//       let filename = 'photo.jpg';
//       if (imageUri) {
//         const uriParts = imageUri.split('/');
//         filename = uriParts[uriParts.length - 1] || 'photo.jpg';
//       }

//       // Determine file type
//       const fileExtension = filename.split('.').pop()?.toLowerCase() || 'jpg';
//       const mimeType = fileExtension === 'png' ? 'image/png' : 
//                       fileExtension === 'jpeg' ? 'image/jpeg' : 
//                       'image/jpeg';

//       console.log('Preparing FormData with:', {
//         uri: imageUri,
//         filename,
//         mimeType
//       });

//       // IMPORTANT: Use the correct format for React Native FormData
//       formData.append('image', {
//         uri: Platform.OS === 'ios' ? imageUri.replace('file://', '') : imageUri,
//         type: mimeType,
//         name: filename,
//       });

//       setCurrentStep('Sending to server...');
//       setProgress(30);

//       console.log('Sending request to:', `${API_BASE_URL}/remove-background`);

//       // Send to Flask API with proper headers
//       const response = await fetch(`${API_BASE_URL}/remove-background`, {
//         method: 'POST',
//         body: formData,
//         // Don't set Content-Type header - let React Native set it automatically
//         // with the boundary for multipart/form-data
//       });

//       setProgress(70);
//       setCurrentStep('Processing image...');

//       console.log('Response status:', response.status);

//       if (!response.ok) {
//         const errorText = await response.text();
//         console.error('Server response error:', errorText);
//         throw new Error(`Server error: ${response.status}`);
//       }

//       const result = await response.json();
//       console.log('Server response:', result);

//       if (result.success) {
//         setProgress(100);
//         setCurrentStep('Complete!');
        
//         // Convert base64 to data URI
//         const processedImageUri = `data:image/png;base64,${result.processed_image}`;
//         setProcessedImage(processedImageUri);
        
//         return processedImageUri;
//       } else {
//         throw new Error(result.error || 'Background removal failed');
//       }

//     } catch (error) {
//       console.error('Background removal error:', error);
//       Alert.alert(
//         'Processing Failed',
//         error.message || 'Failed to remove background. Please check connection.'
//       );
//       throw error;
//     } finally {
//       setLoading(false);
//       setTimeout(() => {
//         setProgress(0);
//         setCurrentStep('');
//       }, 1000);
//     }
//   };

//   return {
//     removeBackground,
//     loading,
//     progress,
//     currentStep,
//   };
// };