import React from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';

export const ResultSection = ({ processedImage }) => {
  if (!processedImage) return null;

  const handleGetAPIKey = () => {
    Linking.openURL('https://www.remove.bg/api');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🎉 Success!</Text>
      <Text style={styles.message}>
        Your background has been processed! You can now save the image.
      </Text>
      
      {/* <View style={styles.tipBox}>
        <Text style={styles.tipTitle}>💡 Want Real Background Removal?</Text>
        <Text style={styles.tipText}>
          This demo simulates the process. For actual background removal:
          {"\n\n"}1. Get a free API key from remove.bg
          {"\n"}2. Replace "YOUR_API_KEY_HERE" in useBackgroundRemoval.js
          {"\n"}3. Uncomment the API code
        </Text>
        
        <Text style={styles.apiLink} onPress={handleGetAPIKey}>
          🔗 Get your free API key here
        </Text>
      </View> */}

      <View style={styles.features}>
        <Text style={styles.featuresTitle}>App Features:</Text>
        <Text style={styles.feature}>✅ Choose from gallery</Text>
        <Text style={styles.feature}>✅ Take photos with camera</Text>
        <Text style={styles.feature}>✅ AI background removal</Text>
        <Text style={styles.feature}>✅ Save processed images</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    marginHorizontal: 20,
    backgroundColor: '#f0fdf4',
    borderRadius: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#22c55e',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#16a34a',
    marginBottom: 10,
    textAlign: 'center',
  },
  message: {
    fontSize: 15,
    color: '#365314',
    lineHeight: 22,
    textAlign: 'center',
    marginBottom: 20,
  },
  tipBox: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#bbf7d0',
    marginBottom: 15,
  },
  tipTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#15803d',
    marginBottom: 10,
  },
  tipText: {
    fontSize: 13,
    color: '#475569',
    lineHeight: 20,
    marginBottom: 12,
  },
  apiLink: {
    fontSize: 14,
    color: '#6366f1',
    fontWeight: '500',
    textDecorationLine: 'underline',
  },
  features: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
  },
  featuresTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#374151',
    marginBottom: 8,
  },
  feature: {
    fontSize: 14,
    color: '#475569',
    marginBottom: 4,
  },
});