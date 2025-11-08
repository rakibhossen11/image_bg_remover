import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

export const ProcessingIndicator = ({ loading, progress, currentStep = '' }) => {
  if (!loading) return null;

  const steps = [
    { progress: 15, label: 'Analyzing' },
    { progress: 35, label: 'Detecting' },
    { progress: 60, label: 'Separating' },
    { progress: 85, label: 'Processing' },
    { progress: 95, label: 'Finalizing' },
  ];

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#6366f1" />
      
      <Text style={styles.stepText}>{currentStep}</Text>
      
      <Text style={styles.progressText}>{progress}%</Text>
      
      <View style={styles.progressBar}>
        <View 
          style={[
            styles.progressFill, 
            { width: `${progress}%` }
          ]} 
        />
      </View>

      {/* Progress Steps */}
      <View style={styles.stepsContainer}>
        {steps.map((step, index) => (
          <View key={index} style={styles.stepContainer}>
            <View style={[
              styles.stepDot,
              progress >= step.progress && styles.stepDotCompleted
            ]}>
              {progress >= step.progress && (
                <Text style={styles.stepDotText}>✓</Text>
              )}
            </View>
            <Text style={[
              styles.stepLabel,
              progress >= step.progress && styles.stepLabelCompleted
            ]}>
              {step.label}
            </Text>
          </View>
        ))}
      </View>

      <Text style={styles.tipText}>
        🎯 Processing your image... This may take a few seconds
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 25,
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    marginHorizontal: 20,
    borderRadius: 16,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: '#e2e8f0',
  },
  stepText: {
    marginTop: 15,
    fontSize: 16,
    color: '#374151',
    fontWeight: '500',
    textAlign: 'center',
    marginBottom: 10,
  },
  progressText: {
    fontSize: 14,
    color: '#6366f1',
    fontWeight: '600',
    marginBottom: 8,
  },
  progressBar: {
    width: '100%',
    height: 8,
    backgroundColor: '#e5e7eb',
    borderRadius: 4,
    marginBottom: 20,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#6366f1',
    borderRadius: 4,
  },
  stepsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 15,
  },
  stepContainer: {
    alignItems: 'center',
    flex: 1,
  },
  stepDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#e5e7eb',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 5,
  },
  stepDotCompleted: {
    backgroundColor: '#10b981',
  },
  stepDotText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  stepLabel: {
    fontSize: 10,
    color: '#9ca3af',
    textAlign: 'center',
  },
  stepLabelCompleted: {
    color: '#10b981',
    fontWeight: '500',
  },
  tipText: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'center',
    fontStyle: 'italic',
  },
});