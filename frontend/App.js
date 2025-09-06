import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { AuthProvider, useAuth } from './context/AuthContext';
import SplashScreen from './components/SplashScreen';

// Import screens
import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import RecoveryScreen from './screens/RecoveryScreen';
import HomeScreen from './screens/HomeScreen';
import CoursesScreen from './screens/CoursesScreen';
import LearnScreen from './screens/LearnScreen';
import PracticeScreen from './screens/PracticeScreen';
import PremiumScreen from './screens/PremiumScreen';

// Import course screens
import WebDevelopmentCourse from './screens/course-screens/WebDevelopment';
import CyberSecurityCourse from './screens/course-screens/CyberSecurity';
import DataScienceCourse from './screens/course-screens/DataScience';
import MobileAppDevelopmentCourse from './screens/course-screens/MobileAppDevelopment';
import DataAnalyticsCourse from './screens/course-screens/DataAnalytics';
import ProjectManagementCourse from './screens/course-screens/ProjectManagement';
import EthicalHackingCourse from './screens/course-screens/EthicalHacking';
import DatabaseAdministratorCourse from './screens/course-screens/DatabaseAdministrator';
import NetworkAdministratorCourse from './screens/course-screens/NetworkAdministrator';

// Import new unified screens
import CourseLessonsScreen from './screens/learning/CourseLessonsScreen';
import CodeEditorScreen from './screens/ide/CodeEditorScreen';
import PaymentScreen from './screens/subscription/PaymentScreen';
import SubscriptionStatusScreen from './screens/subscription/SubscriptionStatusScreen';

// Import new payment and learning screens
import CardPaymentScreen from './screens/CardPaymentScreen';
import MobileMoneyPaymentScreen from './screens/MobileMoneyPaymentScreen';
import PaymentConfirmationScreen from './screens/PaymentConfirmationScreen';
import LessonDetailScreen from './screens/LessonDetailScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Courses') {
            iconName = focused ? 'library' : 'library-outline';
          } else if (route.name === 'Learn') {
            iconName = focused ? 'school' : 'school-outline';
          } else if (route.name === 'Practice') {
            iconName = focused ? 'fitness' : 'fitness-outline';
          } else if (route.name === 'Premium') {
            iconName = focused ? 'diamond' : 'diamond-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#0066CC',
        tabBarInactiveTintColor: 'gray',
        headerShown: false,
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Courses" component={CoursesScreen} />
      <Tab.Screen name="Learn" component={LearnScreen} />
      <Tab.Screen name="Practice" component={PracticeScreen} />
      <Tab.Screen name="Premium" component={PremiumScreen} />
    </Tab.Navigator>
  );
}

function AppContent() {
  const { isLoggedIn } = useAuth();
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    // Hide splash screen after 3 seconds
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  if (showSplash) {
    return <SplashScreen onFinish={() => setShowSplash(false)} />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isLoggedIn ? (
          // Auth screens
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
            <Stack.Screen name="Recovery" component={RecoveryScreen} />
          </>
        ) : (
          // Main app screens
          <>
            <Stack.Screen name="MainTabs" component={TabNavigator} />
            
            {/* Course screens */}
            <Stack.Screen name="WebDevelopment" component={WebDevelopmentCourse} />
            <Stack.Screen name="CyberSecurity" component={CyberSecurityCourse} />
            <Stack.Screen name="DataScience" component={DataScienceCourse} />
            <Stack.Screen name="MobileAppDevelopment" component={MobileAppDevelopmentCourse} />
            <Stack.Screen name="DataAnalytics" component={DataAnalyticsCourse} />
            <Stack.Screen name="ProjectManagement" component={ProjectManagementCourse} />
            <Stack.Screen name="EthicalHacking" component={EthicalHackingCourse} />
            <Stack.Screen name="DatabaseAdministrator" component={DatabaseAdministratorCourse} />
            <Stack.Screen name="NetworkAdministrator" component={NetworkAdministratorCourse} />
            
            {/* Learning screens */}
            <Stack.Screen name="CourseLessons" component={CourseLessonsScreen} />
            <Stack.Screen name="LessonDetail" component={LessonDetailScreen} />
            
            {/* IDE/Practice screens */}
            <Stack.Screen name="CodeEditor" component={CodeEditorScreen} />
            
            {/* Payment screens */}
            <Stack.Screen name="CardPayment" component={CardPaymentScreen} />
            <Stack.Screen name="MobileMoneyPayment" component={MobileMoneyPaymentScreen} />
            <Stack.Screen name="PaymentConfirmation" component={PaymentConfirmationScreen} />
            <Stack.Screen name="Payment" component={PaymentScreen} />
            <Stack.Screen name="SubscriptionStatus" component={SubscriptionStatusScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
