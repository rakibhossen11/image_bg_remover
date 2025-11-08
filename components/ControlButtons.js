import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';

export const ControlButtons = ({
  onSelectImage,
  onTakePhoto,
  onRemoveBackground,
  onSaveImage,
  onClear,
  selectedImage,
  processedImage,
  loading,
  showColorPicker,
  onToggleColorPicker,
}) => {
  return (
    <View style={styles.container}>
      {/* Image Selection Buttons */}
      <View style={styles.buttonRow}>
        <TouchableOpacity 
          style={[styles.button, styles.secondaryButton]}
          onPress={onSelectImage}
        >
          <Text style={styles.secondaryButtonText}>📁 Gallery</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.button, styles.secondaryButton]}
          onPress={onTakePhoto}
        >
          <Text style={styles.secondaryButtonText}>📷 Camera</Text>
        </TouchableOpacity>
      </View>

      {/* Remove Background Button */}
      <TouchableOpacity 
        style={[
          styles.button, 
          styles.primaryButton,
          (!selectedImage || loading) && styles.disabledButton
        ]}
        onPress={onRemoveBackground}
        disabled={!selectedImage || loading}
      >
        <Text style={styles.primaryButtonText}>
          {loading ? '🎨 Processing...' : '✨ Remove Background'}
        </Text>
      </TouchableOpacity>

      {/* Background Color Toggle */}
      {processedImage && (
        <TouchableOpacity 
          style={[styles.button, styles.colorPickerButton]}
          onPress={onToggleColorPicker}
        >
          <Text style={styles.colorPickerButtonText}>
            {showColorPicker ? '🎨 Hide Colors' : '🌈 Change Background'}
          </Text>
        </TouchableOpacity>
      )}

      {/* Save Image Button */}
      {processedImage && (
        <TouchableOpacity 
          style={[styles.button, styles.successButton]}
          onPress={onSaveImage}
        >
          <Text style={styles.primaryButtonText}>💾 Save to Gallery</Text>
        </TouchableOpacity>
      )}

      {/* Clear All Button */}
      {(selectedImage || processedImage) && (
        <TouchableOpacity 
          style={[styles.button, styles.clearButton]}
          onPress={onClear}
        >
          <Text style={styles.clearButtonText}>🗑️ Clear All</Text>
        </TouchableOpacity>
      )}

      {/* Feature Highlights */}
      <View style={styles.features}>
        <Text style={styles.featuresTitle}>🌟 App Features:</Text>
        <View style={styles.featureGrid}>
          <View style={styles.featureItem}>
            <Text style={styles.featureIcon}>📁</Text>
            <Text style={styles.featureText}>Gallery Pick</Text>
          </View>
          <View style={styles.featureItem}>
            <Text style={styles.featureIcon}>📷</Text>
            <Text style={styles.featureText}>Camera Capture</Text>
          </View>
          <View style={styles.featureItem}>
            <Text style={styles.featureIcon}>✨</Text>
            <Text style={styles.featureText}>BG Remove</Text>
          </View>
          <View style={styles.featureItem}>
            <Text style={styles.featureIcon}>🎨</Text>
            <Text style={styles.featureText}>Color Change</Text>
          </View>
          <View style={styles.featureItem}>
            <Text style={styles.featureIcon}>💾</Text>
            <Text style={styles.featureText}>Save Image</Text>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
    gap: 12,
  },
  button: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    marginBottom: 10,
  },
  primaryButton: {
    backgroundColor: '#6366f1',
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: '#d1d5db',
  },
  colorPickerButton: {
    backgroundColor: '#8b5cf6',
  },
  successButton: {
    backgroundColor: '#10b981',
  },
  clearButton: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: '#ef4444',
  },
  disabledButton: {
    backgroundColor: '#9ca3af',
    opacity: 0.7,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButtonText: {
    color: '#374151',
    fontSize: 14,
    fontWeight: '500',
  },
  colorPickerButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  clearButtonText: {
    color: '#ef4444',
    fontSize: 14,
    fontWeight: '500',
  },
  features: {
    backgroundColor: '#f8fafc',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginTop: 15,
  },
  featuresTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
    textAlign: 'center',
  },
  featureGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  featureItem: {
    alignItems: 'center',
    width: '20%',
    marginBottom: 10,
  },
  featureIcon: {
    fontSize: 20,
    marginBottom: 4,
  },
  featureText: {
    fontSize: 10,
    color: '#6b7280',
    textAlign: 'center',
  },
});