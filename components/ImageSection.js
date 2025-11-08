import React from 'react';
import { View, Text, Image, StyleSheet, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');

export const ImageSection = ({ selectedImage, processedImage, backgroundColor }) => {
  const imageToShow = processedImage || (selectedImage ? selectedImage.uri : null);

  return (
    <View style={styles.container}>
      <View style={styles.imageSection}>
        <Text style={styles.sectionTitle}>
          {processedImage ? '✅ Processed Image' : selectedImage ? '📷 Original Image' : '🖼️ Select an Image'}
        </Text>
        
        <View style={[
          styles.imageContainer,
          { backgroundColor: backgroundColor === 'transparent' ? 'transparent' : backgroundColor }
        ]}>
          {imageToShow ? (
            <Image 
              source={{ uri: imageToShow }} 
              style={styles.image}
              resizeMode="contain"
            />
          ) : (
            <View style={styles.placeholder}>
              <Text style={styles.placeholderText}>No image selected</Text>
              <Text style={styles.placeholderSubtext}>
                Choose from gallery or take a photo to start magic!
              </Text>
            </View>
          )}
        </View>

        {backgroundColor !== 'transparent' && processedImage && (
          <Text style={styles.backgroundInfo}>
            Background: {backgroundColor}
          </Text>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 10,
  },
  imageSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
    textAlign: 'center',
  },
  imageContainer: {
    height: 300,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    borderStyle: 'dashed',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25,
  },
  placeholderText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 8,
  },
  placeholderSubtext: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
    lineHeight: 20,
  },
  backgroundInfo: {
    fontSize: 14,
    color: '#6366f1',
    textAlign: 'center',
    marginTop: 8,
    fontWeight: '500',
  },
});