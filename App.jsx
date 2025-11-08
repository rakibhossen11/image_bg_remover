import * as FileSystem from 'expo-file-system';
import * as ImageManipulator from 'expo-image-manipulator';
import * as MediaLibrary from 'expo-media-library';
import React, { useRef, useState } from 'react';
import {
    Alert,
    Dimensions,
    Image,
    ScrollView,
    StyleSheet,
    View
} from 'react-native';
import ViewShot from "react-native-view-shot";
import { BackgroundColorPicker } from './components/BackgroundColorPicker';
import { ControlButtons } from './components/ControlButtons';
import { Header } from './components/Header';
import { ImageSection } from './components/ImageSection';
import { ProcessingIndicator } from './components/ProcessingIndicator';
import { ResultSection } from './components/ResultSection';
import { useBackgroundRemoval } from './hooks/useBackgroundRemoval';
import { useImagePicker } from './hooks/useImagePicker';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const MAX_IMAGE_SIZE = 1024; // Maximum dimension for processing
const MIN_IMAGE_SIZE = 300; // Minimum dimension for processing
const QUALITY = 0.8; // Default quality for processing

export default function App() {
  const viewShotRef = useRef();
  const {
    selectedImage,
    processedImage,
    selectImage,
    takePhoto,
    clearImages,
    setProcessedImage,
  } = useImagePicker();

  const {
    removeBackground,
    loading,
    progress,
    currentStep,
  } = useBackgroundRemoval(setProcessedImage);

  const [selectedColor, setSelectedColor] = useState('transparent');
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [imageSizeInfo, setImageSizeInfo] = useState(null);
  const [optimizationStep, setOptimizationStep] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Function to optimize image size before processing
  const optimizeImageForProcessing = async (imageUri) => {
    try {
      setOptimizationStep('Analyzing image size...');

      // Get original image info
      const fileInfo = await FileSystem.getInfoAsync(imageUri);

      // Get image dimensions
      const getImageSize = (uri) => {
        return new Promise((resolve, reject) => {
          Image.getSize(uri, (width, height) => {
            resolve({ width, height });
          }, reject);
        });
      };

      let originalSize;
      try {
        originalSize = await getImageSize(imageUri);
        setImageSizeInfo({
          original: originalSize,
          originalSize: fileInfo.size
        });
      } catch (error) {
        console.log('Could not get image dimensions, using default');
        originalSize = { width: 800, height: 600 }; // Default size
      }

      setOptimizationStep('Resizing image...');

      // Calculate optimized dimensions
      const { width, height } = originalSize;
      const aspectRatio = width / height;

      let newWidth, newHeight;

      if (width > height) {
        // Landscape
        newWidth = Math.min(width, MAX_IMAGE_SIZE);
        newHeight = newWidth / aspectRatio;
      } else {
        // Portrait or square
        newHeight = Math.min(height, MAX_IMAGE_SIZE);
        newWidth = newHeight * aspectRatio;
      }

      // Ensure minimum size
      if (newWidth < MIN_IMAGE_SIZE) {
        newWidth = MIN_IMAGE_SIZE;
        newHeight = newWidth / aspectRatio;
      }
      if (newHeight < MIN_IMAGE_SIZE) {
        newHeight = MIN_IMAGE_SIZE;
        newWidth = newHeight * aspectRatio;
      }

      newWidth = Math.round(newWidth);
      newHeight = Math.round(newHeight);

      console.log('Optimized dimensions:', { newWidth, newHeight });

      // Only resize if necessary
      if (newWidth === width && newHeight === height) {
        console.log('Image already optimized, using original');
        setOptimizationStep('Image already optimized');
        return imageUri;
      }

      // Resize image using ImageManipulator
      const manipResult = await ImageManipulator.manipulateAsync(
        imageUri,
        [
          {
            resize: {
              width: newWidth,
              height: newHeight,
            },
          },
        ],
        {
          compress: QUALITY,
          format: ImageManipulator.SaveFormat.JPEG,
          base64: false,
        }
      );

      // Get optimized file info
      const optimizedInfo = await FileSystem.getInfoAsync(manipResult.uri);

      setImageSizeInfo(prev => ({
        ...prev,
        optimized: { width: newWidth, height: newHeight },
        optimizedSize: optimizedInfo.size,
        compressionRatio: ((fileInfo.size - optimizedInfo.size) / fileInfo.size * 100).toFixed(1)
      }));

      setOptimizationStep('Optimization complete');

      return manipResult.uri;

    } catch (error) {
      console.error('Image optimization failed:', error);
      setOptimizationStep('Optimization failed, using original');
      // Return original URI if optimization fails
      return imageUri;
    }
  };

  // Function to handle different image sizes with appropriate processing
  const handleRemoveBackground = async () => {
    if (!selectedImage) {
      Alert.alert('Error', 'Please select an image first');
      return;
    }

    try {
      console.log('Starting background removal for:', selectedImage.uri);

      // Optimize image before processing
      const optimizedImageUri = await optimizeImageForProcessing(selectedImage.uri);

      // Call the API to remove background with optimized image
      await removeBackground(optimizedImageUri);

      // Show color picker after successful processing
      setSelectedColor('transparent');
      setShowColorPicker(true);

    } catch (error) {
      console.error('Background removal failed:', error);
    } finally {
      setOptimizationStep(''); // Clear optimization step
    }
  };

  // FIXED: Convert base64 data URI to file URI with proper extension
  const convertBase64ToFile = async (base64Uri, filename = 'background_removed') => {
    try {
      console.log('Converting base64 to file...');
      
      // Extract the base64 data from the data URI
      const base64Data = base64Uri.split(',')[1];
      
      // Create a filename with proper extension
      const fileUri = `${FileSystem.documentDirectory}${filename}_${Date.now()}.png`;
      
      console.log('Writing file to:', fileUri);
      
      // FIX: Use string 'base64' instead of FileSystem.EncodingType.Base64
      await FileSystem.writeAsStringAsync(fileUri, base64Data, {
        encoding: 'base64' // Use string instead of FileSystem.EncodingType
      });
      
      // Verify the file was created
      const fileInfo = await FileSystem.getInfoAsync(fileUri);
      if (!fileInfo.exists) {
        throw new Error('File was not created successfully');
      }
      
      console.log('✅ Base64 converted to file successfully. File size:', fileInfo.size, 'bytes');
      return fileUri;
    } catch (error) {
      console.error('❌ Base64 to file conversion error:', error);
      
      // Alternative method using fetch if the first method fails
      try {
        console.log('Trying alternative conversion method...');
        const alternativeUri = await convertBase64WithFetch(base64Uri, filename);
        return alternativeUri;
      } catch (fallbackError) {
        console.error('❌ Alternative conversion also failed:', fallbackError);
        throw new Error('Failed to convert image for saving');
      }
    }
  };

  // Alternative conversion method using fetch
  const convertBase64WithFetch = async (base64Uri, filename = 'background_removed') => {
    try {
      const fileUri = `${FileSystem.documentDirectory}${filename}_${Date.now()}.png`;
      
      // Use fetch to get the blob and save it
      const response = await fetch(base64Uri);
      const blob = await response.blob();
      
      // Convert blob to base64 string
      const reader = new FileReader();
      return new Promise((resolve, reject) => {
        reader.onload = async () => {
          try {
            const base64String = reader.result.split(',')[1];
            await FileSystem.writeAsStringAsync(fileUri, base64String, {
              encoding: 'base64'
            });
            
            const fileInfo = await FileSystem.getInfoAsync(fileUri);
            if (!fileInfo.exists) {
              reject(new Error('File not created'));
            }
            
            resolve(fileUri);
          } catch (e) {
            reject(e);
          }
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    } catch (error) {
      throw error;
    }
  };

  // Enhanced save function with proper base64 handling
  const handleSaveImage = async () => {
    console.log('Image save button clicked');
    
    if (!processedImage) {
      Alert.alert('Error', 'No processed image to save');
      return;
    }

    setIsSaving(true);

    try {
      // Request permissions
      const { status } = await MediaLibrary.requestPermissionsAsync();
      console.log('Permission status:', status);

      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'This app needs access to your photo library to save images. Please enable permissions in settings.'
        );
        return;
      }

      let finalImageUri;

      // If we have a background color selected, capture the composed view
      if (selectedColor !== 'transparent' && viewShotRef.current) {
        console.log('Capturing view with background color:', selectedColor);
        finalImageUri = await viewShotRef.current.capture();
      } else {
        // Use the processed image directly (transparent background)
        console.log('Using processed image directly');
        finalImageUri = processedImage;
      }

      console.log('Image URI type:', finalImageUri.substring(0, 50));

      let fileUriToSave = finalImageUri;

      // If it's a base64 data URI, convert it to a file URI first
      if (finalImageUri.startsWith('data:image')) {
        console.log('Converting base64 to file URI for saving...');
        fileUriToSave = await convertBase64ToFile(finalImageUri);
      }

      // Verify the file exists before saving
      const fileInfo = await FileSystem.getInfoAsync(fileUriToSave);
      if (!fileInfo.exists) {
        throw new Error('Image file does not exist');
      }

      console.log('File verified. Size:', fileInfo.size, 'bytes');
      console.log('Saving image to gallery...');

      // Save to gallery - now with proper file URI
      await MediaLibrary.saveToLibraryAsync(fileUriToSave);

      // Clean up temporary file if we created one
      if (fileUriToSave !== finalImageUri && fileUriToSave.startsWith(FileSystem.documentDirectory)) {
        try {
          await FileSystem.deleteAsync(fileUriToSave);
          console.log('Temporary file cleaned up');
        } catch (cleanupError) {
          console.warn('Could not clean up temporary file:', cleanupError);
        }
      }

      Alert.alert(
        '🎉 Success!',
        'Image successfully saved to your photo gallery!',
        [{ text: 'OK', style: 'default' }]
      );

      console.log('Image saved to gallery successfully');

    } catch (error) {
      console.error('Save to gallery error:', error);
      
      let errorMessage = 'Failed to save image to gallery. ';
      
      if (error.message.includes('permission') || error.message.includes('PERMISSION')) {
        errorMessage = 'Photo library permission denied. Please enable permissions in settings.';
      } else if (error.message.includes('storage') || error.message.includes('disk')) {
        errorMessage = 'Device storage might be full. Please free up some space and try again.';
      } else if (error.message.includes('format') || error.message.includes('supported') || error.message.includes('extension')) {
        errorMessage = 'Image format not supported for saving.';
      } else if (error.message.includes('file') || error.message.includes('exist')) {
        errorMessage = 'Image file is corrupted or inaccessible. Please try processing the image again.';
      } else {
        errorMessage = `Please try again. Error: ${error.message}`;
      }
      
      Alert.alert('❌ Save Failed', errorMessage);
    } finally {
      setIsSaving(false);
    }
  };

  // Simple direct save method as fallback
  const handleDirectSave = async () => {
    if (!processedImage) return;
    
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') return;

      let finalImageUri = processedImage;
      
      // For ViewShot capture with background color
      if (selectedColor !== 'transparent' && viewShotRef.current) {
        finalImageUri = await viewShotRef.current.capture();
      }

      // Try direct save first (might work on some devices)
      await MediaLibrary.saveToLibraryAsync(finalImageUri);
      return true;
    } catch (error) {
      console.log('Direct save failed:', error);
      return false;
    }
  };

  const handleColorChange = (color) => {
    console.log('Background color changed to:', color);
    setSelectedColor(color);
  };

  const handleClearAll = () => {
    console.log('Clearing all images and resetting state');
    clearImages();
    setSelectedColor('transparent');
    setShowColorPicker(false);
    setImageSizeInfo(null);
    setOptimizationStep('');
  };

  return (
    <View style={styles.container}>
      <Header />

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* ViewShot for capturing the final image with background */}
        <ViewShot
          ref={viewShotRef}
          options={{
            format: "png",
            quality: 0.9,
            result: "data-uri"
          }}
          style={[
            styles.viewShot,
            {
              backgroundColor: selectedColor === 'transparent'
                ? 'transparent'
                : selectedColor
            }
          ]}
        >
          <ImageSection
            selectedImage={selectedImage}
            processedImage={processedImage}
            backgroundColor={selectedColor}
            imageSizeInfo={imageSizeInfo}
          />
        </ViewShot>

        {/* Control Buttons */}
        <ControlButtons
          onSelectImage={selectImage}
          onTakePhoto={takePhoto}
          onRemoveBackground={handleRemoveBackground}
          onSaveImage={handleSaveImage}
          onClear={handleClearAll}
          selectedImage={selectedImage}
          processedImage={processedImage}
          loading={loading || isSaving}
          showColorPicker={showColorPicker}
          onToggleColorPicker={() => setShowColorPicker(!showColorPicker)}
        />

        {/* Loading Indicator */}
        <ProcessingIndicator
          loading={loading || optimizationStep !== '' || isSaving}
          progress={progress}
          currentStep={optimizationStep || currentStep || (isSaving ? 'Saving to gallery...' : '')}
          imageSizeInfo={imageSizeInfo}
        />

        {/* Background Color Picker */}
        {showColorPicker && (
          <BackgroundColorPicker
            selectedColor={selectedColor}
            onColorChange={handleColorChange}
          />
        )}

        {/* Result Section */}
        <ResultSection
          processedImage={processedImage}
          selectedColor={selectedColor}
          imageSizeInfo={imageSizeInfo}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 30,
  },
  viewShot: {
    borderRadius: 16,
    margin: 20,
    padding: 10,
    minHeight: 300,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
});

// import * as FileSystem from 'expo-file-system';
// import * as ImageManipulator from 'expo-image-manipulator';
// import * as MediaLibrary from 'expo-media-library';
// import React, { useRef, useState } from 'react';
// import {
//   Alert,
//   Dimensions,
//   Image,
//   ScrollView,
//   StyleSheet,
//   View
// } from 'react-native';
// import ViewShot from "react-native-view-shot";
// import { BackgroundColorPicker } from './components/BackgroundColorPicker';
// import { ControlButtons } from './components/ControlButtons';
// import { Header } from './components/Header';
// import { ImageSection } from './components/ImageSection';
// import { ProcessingIndicator } from './components/ProcessingIndicator';
// import { ResultSection } from './components/ResultSection';
// import { useBackgroundRemoval } from './hooks/useBackgroundRemoval';
// import { useImagePicker } from './hooks/useImagePicker';

// const { width: SCREEN_WIDTH } = Dimensions.get('window');
// const MAX_IMAGE_SIZE = 1024; // Maximum dimension for processing
// const MIN_IMAGE_SIZE = 300; // Minimum dimension for processing
// const QUALITY = 0.8; // Default quality for processing

// export default function App() {
//   const viewShotRef = useRef();
//   const {
//     selectedImage,
//     processedImage,
//     selectImage,
//     takePhoto,
//     clearImages,
//     setProcessedImage,
//   } = useImagePicker();

//   const {
//     removeBackground,
//     loading,
//     progress,
//     currentStep,
//   } = useBackgroundRemoval(setProcessedImage);

//   const [selectedColor, setSelectedColor] = useState('transparent');
//   const [showColorPicker, setShowColorPicker] = useState(false);
//   const [imageSizeInfo, setImageSizeInfo] = useState(null);
//   const [optimizationStep, setOptimizationStep] = useState('');
//   const [isSaving, setIsSaving] = useState(false);

//   // Function to optimize image size before processing
//   const optimizeImageForProcessing = async (imageUri) => {
//     try {
//       setOptimizationStep('Analyzing image size...');

//       // Get original image info
//       const fileInfo = await FileSystem.getInfoAsync(imageUri);

//       // Get image dimensions
//       const getImageSize = (uri) => {
//         return new Promise((resolve, reject) => {
//           Image.getSize(uri, (width, height) => {
//             resolve({ width, height });
//           }, reject);
//         });
//       };

//       let originalSize;
//       try {
//         originalSize = await getImageSize(imageUri);
//         setImageSizeInfo({
//           original: originalSize,
//           originalSize: fileInfo.size
//         });
//       } catch (error) {
//         console.log('Could not get image dimensions, using default');
//         originalSize = { width: 800, height: 600 }; // Default size
//       }

//       setOptimizationStep('Resizing image...');

//       // Calculate optimized dimensions
//       const { width, height } = originalSize;
//       const aspectRatio = width / height;

//       let newWidth, newHeight;

//       if (width > height) {
//         // Landscape
//         newWidth = Math.min(width, MAX_IMAGE_SIZE);
//         newHeight = newWidth / aspectRatio;
//       } else {
//         // Portrait or square
//         newHeight = Math.min(height, MAX_IMAGE_SIZE);
//         newWidth = newHeight * aspectRatio;
//       }

//       // Ensure minimum size
//       if (newWidth < MIN_IMAGE_SIZE) {
//         newWidth = MIN_IMAGE_SIZE;
//         newHeight = newWidth / aspectRatio;
//       }
//       if (newHeight < MIN_IMAGE_SIZE) {
//         newHeight = MIN_IMAGE_SIZE;
//         newWidth = newHeight * aspectRatio;
//       }

//       newWidth = Math.round(newWidth);
//       newHeight = Math.round(newHeight);

//       console.log('Optimized dimensions:', { newWidth, newHeight });

//       // Only resize if necessary
//       if (newWidth === width && newHeight === height) {
//         console.log('Image already optimized, using original');
//         setOptimizationStep('Image already optimized');
//         return imageUri;
//       }

//       // Resize image using ImageManipulator
//       const manipResult = await ImageManipulator.manipulateAsync(
//         imageUri,
//         [
//           {
//             resize: {
//               width: newWidth,
//               height: newHeight,
//             },
//           },
//         ],
//         {
//           compress: QUALITY,
//           format: ImageManipulator.SaveFormat.JPEG,
//           base64: false,
//         }
//       );

//       // Get optimized file info
//       const optimizedInfo = await FileSystem.getInfoAsync(manipResult.uri);

//       setImageSizeInfo(prev => ({
//         ...prev,
//         optimized: { width: newWidth, height: newHeight },
//         optimizedSize: optimizedInfo.size,
//         compressionRatio: ((fileInfo.size - optimizedInfo.size) / fileInfo.size * 100).toFixed(1)
//       }));

//       setOptimizationStep('Optimization complete');

//       return manipResult.uri;

//     } catch (error) {
//       console.error('Image optimization failed:', error);
//       setOptimizationStep('Optimization failed, using original');
//       // Return original URI if optimization fails
//       return imageUri;
//     }
//   };

//   // Function to handle different image sizes with appropriate processing
//   const handleRemoveBackground = async () => {
//     if (!selectedImage) {
//       Alert.alert('Error', 'Please select an image first');
//       return;
//     }

//     try {
//       console.log('Starting background removal for:', selectedImage.uri);

//       // Optimize image before processing
//       const optimizedImageUri = await optimizeImageForProcessing(selectedImage.uri);

//       // Call the API to remove background with optimized image
//       await removeBackground(optimizedImageUri);

//       // Show color picker after successful processing
//       setSelectedColor('transparent');
//       setShowColorPicker(true);

//     } catch (error) {
//       console.error('Background removal failed:', error);
//     } finally {
//       setOptimizationStep(''); // Clear optimization step
//     }
//   };

//   // Enhanced save function with size optimization
//   const handleSaveImage = async () => {
//     console.log('Image save button clicked');
    
//     if (!processedImage) {
//       Alert.alert('Error', 'No processed image to save');
//       return;
//     }

//     setIsSaving(true);

//     try {
//       // Request permissions
//       const { status } = await MediaLibrary.requestPermissionsAsync();
//       console.log('Permission status:', status);

//       if (status !== 'granted') {
//         Alert.alert(
//           'Permission Required',
//           'This app needs access to your photo library to save images. Please enable permissions in settings.'
//         );
//         return;
//       }

//       let finalImageUri;

//       // If we have a background color selected, capture the composed view
//       if (selectedColor !== 'transparent' && viewShotRef.current) {
//         console.log('Capturing view with background color:', selectedColor);
//         finalImageUri = await viewShotRef.current.capture();
//       } else {
//         // Use the processed image directly (transparent background)
//         console.log('Using processed image directly');
//         finalImageUri = processedImage;
//       }

//       console.log('Saving image to gallery:', finalImageUri?.substring(0, 100));

//       // Save to gallery - MediaLibrary should handle both file URIs and base64 data URIs
//       await MediaLibrary.saveToLibraryAsync(finalImageUri);

//       Alert.alert(
//         '🎉 Success!',
//         'Image successfully saved to your photo gallery!',
//         [{ text: 'OK', style: 'default' }]
//       );

//       console.log('Image saved to gallery successfully');

//     } catch (error) {
//       console.error('Save to gallery error:', error);
      
//       let errorMessage = 'Failed to save image to gallery. ';
      
//       if (error.message.includes('permission') || error.message.includes('PERMISSION')) {
//         errorMessage = 'Photo library permission denied. Please enable permissions in settings.';
//       } else if (error.message.includes('storage') || error.message.includes('disk')) {
//         errorMessage = 'Device storage might be full. Please free up some space and try again.';
//       } else if (error.message.includes('format') || error.message.includes('supported')) {
//         errorMessage = 'Image format not supported for saving.';
//       } else {
//         errorMessage = `Please try again. Error: ${error.message}`;
//       }
      
//       Alert.alert('❌ Save Failed', errorMessage);
//     } finally {
//       setIsSaving(false);
//     }
//   };

//   // Function to optimize image for saving (reduce file size) - Keep as backup
//   const optimizeImageForSaving = async (imageUri) => {
//     try {
//       console.log('Optimizing image for saving...');

//       if (imageUri.startsWith('data:image')) {
//         // For base64 images, convert to file first
//         const filename = `optimized_${Date.now()}.jpg`;
//         const fileUri = FileSystem.documentDirectory + filename;
//         const base64Data = imageUri.split(',')[1];

//         await FileSystem.writeAsStringAsync(fileUri, base64Data, {
//           encoding: 'base64',
//         });

//         // Now optimize the file
//         const manipResult = await ImageManipulator.manipulateAsync(
//           fileUri,
//           [
//             {
//               resize: {
//                 width: SCREEN_WIDTH * 2,
//                 height: SCREEN_WIDTH * 2,
//               },
//             },
//           ],
//           {
//             compress: 0.9,
//             format: ImageManipulator.SaveFormat.JPEG,
//             base64: true,
//           }
//         );

//         // Clean up temporary file
//         await FileSystem.deleteAsync(fileUri);

//         return manipResult.uri;
//       } else {
//         // For file URIs, optimize directly
//         const manipResult = await ImageManipulator.manipulateAsync(
//           imageUri,
//           [
//             {
//               resize: {
//                 width: SCREEN_WIDTH * 2,
//                 height: SCREEN_WIDTH * 2,
//               },
//             },
//           ],
//           {
//             compress: 0.9,
//             format: ImageManipulator.SaveFormat.JPEG,
//             base64: false,
//           }
//         );

//         return manipResult.uri;
//       }
//     } catch (error) {
//       console.error('Image optimization for saving failed:', error);
//       throw error;
//     }
//   };

//   const handleColorChange = (color) => {
//     console.log('Background color changed to:', color);
//     setSelectedColor(color);
//   };

//   const handleClearAll = () => {
//     console.log('Clearing all images and resetting state');
//     clearImages();
//     setSelectedColor('transparent');
//     setShowColorPicker(false);
//     setImageSizeInfo(null);
//     setOptimizationStep('');
//   };

//   return (
//     <View style={styles.container}>
//       <Header />

//       <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
//         {/* ViewShot for capturing the final image with background */}
//         <ViewShot
//           ref={viewShotRef}
//           options={{
//             format: "png",
//             quality: 0.9,
//             result: "data-uri"
//           }}
//           style={[
//             styles.viewShot,
//             {
//               backgroundColor: selectedColor === 'transparent'
//                 ? 'transparent'
//                 : selectedColor
//             }
//           ]}
//         >
//           <ImageSection
//             selectedImage={selectedImage}
//             processedImage={processedImage}
//             backgroundColor={selectedColor}
//             imageSizeInfo={imageSizeInfo}
//           />
//         </ViewShot>

//         {/* Control Buttons */}
//         <ControlButtons
//           onSelectImage={selectImage}
//           onTakePhoto={takePhoto}
//           onRemoveBackground={handleRemoveBackground}
//           onSaveImage={handleSaveImage}
//           onClear={handleClearAll}
//           selectedImage={selectedImage}
//           processedImage={processedImage}
//           loading={loading || isSaving}
//           showColorPicker={showColorPicker}
//           onToggleColorPicker={() => setShowColorPicker(!showColorPicker)}
//         />

//         {/* Loading Indicator */}
//         <ProcessingIndicator
//           loading={loading || optimizationStep !== '' || isSaving}
//           progress={progress}
//           currentStep={optimizationStep || currentStep || (isSaving ? 'Saving to gallery...' : '')}
//           imageSizeInfo={imageSizeInfo}
//         />

//         {/* Background Color Picker */}
//         {showColorPicker && (
//           <BackgroundColorPicker
//             selectedColor={selectedColor}
//             onColorChange={handleColorChange}
//           />
//         )}

//         {/* Result Section */}
//         <ResultSection
//           processedImage={processedImage}
//           selectedColor={selectedColor}
//           imageSizeInfo={imageSizeInfo}
//         />
//       </ScrollView>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#f8f9fa',
//   },
//   scrollView: {
//     flex: 1,
//   },
//   scrollContent: {
//     paddingBottom: 30,
//   },
//   viewShot: {
//     borderRadius: 16,
//     margin: 20,
//     padding: 10,
//     minHeight: 300,
//     justifyContent: 'center',
//     alignItems: 'center',
//     shadowColor: '#000',
//     shadowOffset: {
//       width: 0,
//       height: 2,
//     },
//     shadowOpacity: 0.1,
//     shadowRadius: 3.84,
//     elevation: 5,
//   },
// });