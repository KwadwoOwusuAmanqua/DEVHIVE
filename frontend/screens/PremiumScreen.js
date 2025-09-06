import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert, ActivityIndicator } from 'react-native';
import unifiedApi from '../services/unifiedApi';
import { useAuth } from '../context/AuthContext';

const PRIMARY_BLUE = '#3498db';

const PremiumScreen = ({ navigation, route }) => {
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [selectedMethod, setSelectedMethod] = useState(null);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { userId } = route.params || {};

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      setLoading(true);
      console.log('=== FETCHING PLANS ===');
      const response = await unifiedApi.getAvailablePlans();
      console.log('Raw API response:', JSON.stringify(response, null, 2));
      
      if (response && response.success && response.data && Array.isArray(response.data)) {
        console.log('✅ Success: Setting plans from API:', response.data);
        setPlans(response.data);
      } else {
        console.log('❌ Invalid response format or API error');
        // Fallback to demo plans if API fails
        const demoPlans = [
          { id: 1, name: 'Monthly Plan', price: 29.99, currency: 'GHS', durationDays: 30 },
          { id: 2, name: 'Yearly Plan', price: 299.99, currency: 'GHS', durationDays: 365 },
        ];
        setPlans(demoPlans);
      }
    } catch (error) {
      console.log('❌ Network Error:', error);
      // Fallback to demo plans if network fails
      const demoPlans = [
        { id: 1, name: 'Monthly Plan', price: 29.99, currency: 'GHS', durationDays: 30 },
        { id: 2, name: 'Yearly Plan', price: 299.99, currency: 'GHS', durationDays: 365 },
      ];
      setPlans(demoPlans);
    } finally {
      setLoading(false);
    }
  };

  const handleNext = () => {
    if (!selectedPlan) {
      Alert.alert('Error', 'Please select a plan');
      return;
    }
    
    if (!selectedMethod) {
      Alert.alert('Error', 'Please select a payment method');
      return;
    }

    // Get userId from user context or route params
    const currentUserId = user?.id || userId;
    if (!currentUserId) {
      Alert.alert('Error', 'User ID not found. Please log in again.');
      return;
    }

    console.log('Navigating to payment with userId:', currentUserId);

    if (selectedMethod === 'card') {
      navigation.navigate('CardPayment', { plan: selectedPlan, userId: currentUserId });
    } else if (selectedMethod === 'mobile') {
      navigation.navigate('MobileMoneyPayment', { plan: selectedPlan, userId: currentUserId });
    }
  };



  const renderRadio = (label, value, selected, onPress, subtitle = null) => (
    <TouchableOpacity style={styles.option} onPress={() => onPress(value)}>
      <View style={[styles.radio, selected === value && styles.radioSelected]} />
      <View style={styles.optionContent}>
        <Text style={styles.label}>{label}</Text>
        {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      </View>
    </TouchableOpacity>
  );

  const formatPrice = (price, currency = 'GHS') => {
    return `${currency} ${price.toFixed(2)}`;
  };

  const formatDuration = (durationDays) => {
    if (durationDays === 30) return '1 Month';
    if (durationDays === 365) return '1 Year';
    return `${durationDays} Days`;
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={PRIMARY_BLUE} />
        <Text style={styles.loadingText}>Loading plans...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Choose Your Plan</Text>
        <Text style={styles.subtitle}>Select a subscription plan and payment method</Text>
      </View>

      {/* Plans Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Available Plans</Text>
        {plans.map((plan) => (
          <TouchableOpacity
            key={plan.id}
            style={[styles.planCard, selectedPlan?.id === plan.id && styles.selectedPlan]}
            onPress={() => setSelectedPlan(plan)}
          >
            <View style={styles.planHeader}>
              <Text style={styles.planName}>{plan.name}</Text>
              <Text style={styles.planPrice}>{formatPrice(plan.price, plan.currency)}</Text>
            </View>
            <Text style={styles.planDuration}>{formatDuration(plan.durationDays)}</Text>
            {plan.description && <Text style={styles.planDescription}>{plan.description}</Text>}
          </TouchableOpacity>
        ))}
      </View>

      {/* Payment Methods Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Payment Method</Text>
        {renderRadio('Credit/Debit Card', 'card', selectedMethod, setSelectedMethod, 'Secure payment via Paystack')}
        {renderRadio('Mobile Money', 'mobile', selectedMethod, setSelectedMethod, 'MTN, Vodafone, AirtelTigo')}
      </View>

      {/* Next Button */}
      <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
        <Text style={styles.nextButtonText}>Continue to Payment</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f8f8',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f8f8',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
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
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  planCard: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: '#e0e0e0',
  },
  selectedPlan: {
    borderColor: PRIMARY_BLUE,
    backgroundColor: '#f0f8ff',
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  planName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  planPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: PRIMARY_BLUE,
  },
  planDuration: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  planDescription: {
    fontSize: 12,
    color: '#999',
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#ccc',
    marginRight: 15,
  },
  radioSelected: {
    borderColor: PRIMARY_BLUE,
    backgroundColor: PRIMARY_BLUE,
  },
  optionContent: {
    flex: 1,
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  nextButton: {
    backgroundColor: PRIMARY_BLUE,
    paddingVertical: 15,
    margin: 20,
    borderRadius: 10,
    alignItems: 'center',
  },
  nextButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },

});

export default PremiumScreen; 