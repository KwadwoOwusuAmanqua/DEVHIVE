import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import unifiedApi from '../services/unifiedApi';

const PRIMARY_BLUE = '#3498db';

const PaymentConfirmationScreen = ({ navigation, route }) => {
  const { plan, paymentData, paymentMethod = 'card' } = route.params;
  const [verificationStatus, setVerificationStatus] = useState('pending');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (paymentData && paymentData.reference) {
      verifyPayment();
    } else {
      setLoading(false);
    }
  }, []);

  // Retry verification for pending payments
  useEffect(() => {
    if (verificationStatus === 'pending') {
      const timer = setTimeout(() => {
        verifyPayment();
      }, 5000); // Retry every 5 seconds
      
      return () => clearTimeout(timer);
    }
  }, [verificationStatus]);

  const verifyPayment = async () => {
    try {
      console.log('Verifying payment with reference:', paymentData.reference);
      const response = await unifiedApi.verifyPayment(paymentData.reference);
      
      console.log('Verification response:', response);
      
      if (response && response.success && response.data) {
        const verificationData = response.data;
        const status = verificationData.transaction_status || verificationData.status;
        
        if (status === 'success') {
          setVerificationStatus('success');
        } else if (status === 'pending') {
          setVerificationStatus('pending');
        } else {
          setVerificationStatus('failed');
        }
      } else {
        setVerificationStatus('failed');
      }
    } catch (error) {
      console.error('Payment verification error:', error);
      setVerificationStatus('failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDone = () => {
    navigation.navigate('Home');
  };

  const handleRetry = () => {
    navigation.goBack();
  };

  const getStatusIcon = () => {
    switch (verificationStatus) {
      case 'success':
        return '✓';
      case 'failed':
        return '✗';
      default:
        return '⏳';
    }
  };

  const getStatusColor = () => {
    switch (verificationStatus) {
      case 'success':
        return '#28a745';
      case 'failed':
        return '#dc3545';
      default:
        return '#ffc107';
    }
  };

  const getStatusText = () => {
    switch (verificationStatus) {
      case 'success':
        return 'Payment Successful!';
      case 'failed':
        return 'Payment Failed';
      default:
        return 'Verifying Payment...';
    }
  };

  const getStatusMessage = () => {
    switch (verificationStatus) {
      case 'success':
        return `Your ${plan.name} subscription has been activated successfully. You now have access to all premium features.`;
      case 'failed':
        return 'The payment could not be processed. Please try again or contact support if the problem persists.';
      default:
        return 'We are verifying your payment. This may take a few moments.';
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.loadingText}>Verifying payment...</Text>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Payment Status</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.statusContainer}>
          <View style={[styles.statusIcon, { backgroundColor: getStatusColor() }]}>
            <Text style={styles.statusIconText}>{getStatusIcon()}</Text>
          </View>
          <Text style={[styles.statusText, { color: getStatusColor() }]}>
            {getStatusText()}
          </Text>
          <Text style={styles.statusMessage}>{getStatusMessage()}</Text>
        </View>

        <View style={styles.paymentDetails}>
          <Text style={styles.detailsTitle}>Payment Details</Text>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Plan:</Text>
            <Text style={styles.detailValue}>{plan.name}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Amount:</Text>
            <Text style={styles.detailValue}>{plan.currency} {plan.price.toFixed(2)}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Method:</Text>
            <Text style={styles.detailValue}>
              {paymentMethod === 'mobile' ? 'Mobile Money' : 'Card Payment'}
            </Text>
          </View>
          {paymentData && paymentData.reference && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Reference:</Text>
              <Text style={styles.detailValue}>{paymentData.reference}</Text>
            </View>
          )}
        </View>

        {verificationStatus === 'success' && (
          <View style={styles.successFeatures}>
            <Text style={styles.featuresTitle}>What's Next?</Text>
            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>🎓</Text>
              <Text style={styles.featureText}>Access all premium courses</Text>
            </View>
            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>💻</Text>
              <Text style={styles.featureText}>Use the advanced code editor</Text>
            </View>
            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>🚀</Text>
              <Text style={styles.featureText}>Run code in real-time</Text>
            </View>
            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>📱</Text>
              <Text style={styles.featureText}>Priority support</Text>
            </View>
          </View>
        )}

        <View style={styles.buttonContainer}>
          {verificationStatus === 'success' ? (
            <TouchableOpacity style={styles.doneButton} onPress={handleDone}>
              <Text style={styles.doneButtonText}>Start Learning</Text>
            </TouchableOpacity>
          ) : verificationStatus === 'failed' ? (
            <TouchableOpacity style={styles.retryButton} onPress={handleRetry}>
              <Text style={styles.retryButtonText}>Try Again</Text>
            </TouchableOpacity>
          ) : verificationStatus === 'pending' ? (
            <TouchableOpacity style={styles.retryButton} onPress={verifyPayment}>
              <Text style={styles.retryButtonText}>Check Payment Status</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f8f8',
  },
  header: {
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: PRIMARY_BLUE,
    textAlign: 'center',
  },
  content: {
    padding: 20,
  },
  statusContainer: {
    backgroundColor: '#fff',
    padding: 30,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statusIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  statusIconText: {
    fontSize: 40,
    color: '#fff',
    fontWeight: 'bold',
  },
  statusText: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  statusMessage: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
  },
  paymentDetails: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  detailsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  successFeatures: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  featuresTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  featureIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  featureText: {
    fontSize: 16,
    color: '#333',
    flex: 1,
  },
  buttonContainer: {
    marginTop: 20,
  },
  doneButton: {
    backgroundColor: PRIMARY_BLUE,
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  doneButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  retryButton: {
    backgroundColor: '#dc3545',
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  loadingText: {
    fontSize: 18,
    color: '#666',
    textAlign: 'center',
  },
});

export default PaymentConfirmationScreen; 