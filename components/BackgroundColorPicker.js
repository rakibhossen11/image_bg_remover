import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const colors = [
  { name: 'Transparent', value: 'transparent' },
  { name: 'White', value: '#ffffff' },
  { name: 'Black', value: '#000000' },
  { name: 'Red', value: '#ef4444' },
  { name: 'Green', value: '#10b981' },
  { name: 'Blue', value: '#3b82f6' },
  { name: 'Yellow', value: '#f59e0b' },
  { name: 'Purple', value: '#8b5cf6' },
  { name: 'Pink', value: '#ec4899' },
  { name: 'Gray', value: '#6b7280' },
  { name: 'Orange', value: '#f97316' },
  { name: 'Teal', value: '#14b8a6' },
];

export const BackgroundColorPicker = ({ selectedColor, onColorChange }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>🎨 Choose Background Color</Text>
      
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {colors.map((color) => (
          <TouchableOpacity
            key={color.value}
            style={[
              styles.colorOption,
              { 
                backgroundColor: color.value === 'transparent' ? '#f1f5f9' : color.value,
                borderColor: color.value === 'transparent' ? '#cbd5e1' : color.value
              },
              selectedColor === color.value && styles.colorOptionSelected
            ]}
            onPress={() => onColorChange(color.value)}
          >
            <View style={[
              styles.colorPreview,
              { backgroundColor: color.value === 'transparent' ? 'transparent' : color.value },
              color.value === 'transparent' && styles.transparentPreview
            ]}>
              {color.value === 'transparent' && (
                <Text style={styles.transparentText}>T</Text>
              )}
            </View>
            <Text style={[
              styles.colorName,
              selectedColor === color.value && styles.colorNameSelected
            ]}>
              {color.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.currentSelection}>
        <Text style={styles.currentSelectionText}>
          Current: <Text style={{ color: '#6366f1', fontWeight: '600' }}>
            {colors.find(c => c.value === selectedColor)?.name || 'Custom'}
          </Text>
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
    marginBottom: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 15,
    textAlign: 'center',
  },
  scrollContent: {
    paddingVertical: 5,
  },
  colorOption: {
    alignItems: 'center',
    marginRight: 12,
    padding: 10,
    borderRadius: 12,
    borderWidth: 2,
    minWidth: 70,
  },
  colorOptionSelected: {
    borderColor: '#6366f1',
    transform: [{ scale: 1.05 }],
  },
  colorPreview: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#d1d5db',
    justifyContent: 'center',
    alignItems: 'center',
  },
  transparentPreview: {
    borderStyle: 'dashed',
    borderColor: '#94a3b8',
  },
  transparentText: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: 'bold',
  },
  colorName: {
    fontSize: 11,
    color: '#6b7280',
    fontWeight: '500',
    textAlign: 'center',
  },
  colorNameSelected: {
    color: '#6366f1',
    fontWeight: '600',
  },
  currentSelection: {
    marginTop: 15,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    alignItems: 'center',
  },
  currentSelectionText: {
    fontSize: 14,
    color: '#374151',
  },
});