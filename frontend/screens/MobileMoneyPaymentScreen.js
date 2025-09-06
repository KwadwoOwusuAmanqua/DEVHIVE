import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert, TextInput } from 'react-native';
import unifiedApi from '../services/unifiedApi';
import { useAuth } from '../context/AuthContext';

const PRIMARY_BLUE = '#3498db';

const MobileMoneyPaymentScreen = ({ navigation, route }) => {
  const { plan, userId } = route.params;
  const { user } = useAuth();
  const [phoneNumber, setPhoneNumber] = useState('');
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [loading, setLoading] = useState(false);

  const providers = [
    { id: 'mtn', name: 'MTN Mobile Money', color: '#FFC107' },
    { id: 'vodafone', name: 'Vodafone Cash', color: '#E60000' },
    { id: 'airteltigo', name: 'AirtelTigo Money', color: '#0066CC' },
  ];

  const formatPhoneNumber = (text) => {
    const cleaned = text.replace(/\D/g, '');
    if (cleaned.startsWith('0')) {
      return '+233' + cleaned.slice(1);
    }
    if (cleaned.startsWith('233')) {
      return '+' + cleaned;
    }
    return cleaned;
  };

  const validateForm = () => {
    if (!phoneNumber.match(/^\+233[0-9]{9}$/)) {
      Alert.alert('Error', 'Please enter a valid Ghanaian phone number');
      return false;
    }
    if (!selectedProvider) {
      Alert.alert('Error', 'Please select a mobile money provider');
      return false;
    }
    return true;
  };

  const handlePayment = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const paymentData = {
        phoneNumber: phoneNumber,
        amount: plan.price,
        provider: selectedProvider,
        email: user?.email || 'user@example.com', // Use user email if available
        userId: userId,
        planId: plan.id,
      };

      console.log('=== MOBILE MONEY PAYMENT DEBUG ===');
      console.log('User data:', user);
      console.log('Plan data:', plan);
      console.log('UserId from params:', userId);
      console.log('Payment data being sent:', paymentData);
      
      const response = await unifiedApi.initializeMobileMoneyPayment(paymentData);
      
      console.log('Payment response:', response);
      
      if (response && response.success && response.data) {
        const { authorizationUrl, reference } = response.data;
        
        Alert.alert(
          'Payment Initiated',
          `A payment request has been sent to ${phoneNumber}. Please check your phone and complete the payment.`,
          [
            {
              text: 'OK',
              onPress: () => navigation.navigate('PaymentConfirmation', { 
                plan, 
                paymentData: response.data,
                paymentMethod: 'mobile',
                reference: reference
              }),
            },
          ]
        );
      } else {
        Alert.alert('Error', 'Failed to initialize payment. Please try again.');
      }
    } catch (error) {
      console.error('=== MOBILE MONEY PAYMENT ERROR ===');
      console.error('Error details:', error);
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
      Alert.alert('Error', `Payment failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    Alert.alert(
      'Cancel Payment',
      'Are you sure you want to cancel this payment?',
      [
        { text: 'No', style: 'cancel' },
        { text: 'Yes', onPress: () => navigation.goBack() },
      ]
    );
  };

  const getProviderColor = (providerName) => {
    const provider = providers.find(p => p.name === providerName);
    return provider ? provider.color : PRIMARY_BLUE;
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Mobile Money Payment</Text>
        <Text style={styles.subtitle}>Complete your subscription payment</Text>
      </View>

      <View style={styles.planSummary}>
        <Text style={styles.planName}>{plan.name}</Text>
        <Text style={styles.planPrice}>{plan.currency} {plan.price.toFixed(2)}</Text>
        <Text style={styles.planDuration}>
          {plan.durationDays === 30 ? '1 Month' : plan.durationDays === 365 ? '1 Year' : `${plan.durationDays} Days`}
        </Text>
      </View>

      <View style={styles.formContainer}>
        <Text style={styles.sectionTitle}>Payment Details</Text>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Phone Number</Text>
          <TextInput
            style={styles.input}
            value={phoneNumber}
            onChangeText={(text) => setPhoneNumber(formatPhoneNumber(text))}
            placeholder="+233 24 123 4567"
            keyboardType="phone-pad"
            maxLength={13}
          />
        </View>

        <View style={styles.providerSection}>
          <Text style={styles.label}>Select Provider</Text>
          {providers.map((provider) => (
            <TouchableOpacity
              key={provider.id}
              style={[
                styles.providerOption,
                selectedProvider === provider.id && styles.selectedProvider,
              ]}
              onPress={() => setSelectedProvider(provider.id)}
            >
              <View style={[styles.providerIcon, { backgroundColor: provider.color }]}>
                <Text style={styles.providerIconText}>{provider.name.charAt(0)}</Text>
              </View>
              <Text style={styles.providerName}>{provider.name}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.payButton, loading && styles.payButtonDisabled]} 
          onPress={handlePayment}
          disabled={loading}
        >
          <Text style={styles.payButtonText}>
            {loading ? 'Processing...' : `Pay ${plan.currency} ${plan.price.toFixed(2)}`}
          </Text>
        </TouchableOpacity>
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
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginTop: 5,
  },
  planSummary: {
    backgroundColor: '#fff',
    padding: 20,
    margin: 20,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  planName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  planPrice: {
    fontSize: 24,
    fontWeight: 'bold',
    color: PRIMARY_BLUE,
    marginBottom: 5,
  },
  planDuration: {
    fontSize: 14,
    color: '#666',
  },
  formContainer: {
    backgroundColor: '#fff',
    margin: 20,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  providerSection: {
    marginBottom: 20,
  },
  providerOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    marginBottom: 10,
    backgroundColor: '#fff',
  },
  selectedProvider: {
    borderColor: PRIMARY_BLUE,
    backgroundColor: '#f0f8ff',
  },
  providerIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  providerIconText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  providerName: {
    fontSize: 16,
    color: '#333',
    flex: 1,
  },
  buttonContainer: {
    flexDirection: 'row',
    padding: 20,
    gap: 15,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#fff',
    paddingVertical: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '600',
  },
  payButton: {
    flex: 2,
    backgroundColor: PRIMARY_BLUE,
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  payButtonDisabled: {
    backgroundColor: '#ccc',
  },
  payButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default MobileMoneyPaymentScreen; 