import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { DrawerNavigationProp } from '@react-navigation/drawer';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius, Shadow } from '../../theme';
import { DrawerParamList, PaymentMethod, PaymentRecord } from '../../types';
import { GradientHeader } from '../../components/common/GradientHeader';
import { PrimaryButton } from '../../components/buttons/PrimaryButton';
import { paymentService } from '../../services/payments';

type PaymentNavigationProp = DrawerNavigationProp<DrawerParamList, 'Payment'>;

export const PaymentScreen: React.FC = () => {
  const navigation = useNavigation<PaymentNavigationProp>();

  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('stripe');
  const [loading, setLoading] = useState(false);
  const [paymentResult, setPaymentResult] = useState<PaymentRecord | null>(null);
  const [paymentAmount] = useState(9.99); // $9.99 Premium upgrade

  const handlePay = async () => {
    setLoading(true);
    setPaymentResult(null);
    try {
      const record = await paymentService.processPayment(selectedMethod, paymentAmount);
      setPaymentResult(record);
    } catch (e) {
      console.log('Payment error', e);
    } finally {
      setLoading(false);
    }
  };

  const resetPaymentState = () => {
    setPaymentResult(null);
  };

  const getMethodName = (method: PaymentMethod) => {
    switch (method) {
      case 'stripe': return 'Stripe Credit Card';
      case 'easypaisa': return 'EasyPaisa Mobile Wallet';
      case 'jazzcash': return 'JazzCash Mobile Wallet';
    }
  };

  // If loading, show payment processing screen
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingTitle}>Processing Secure Checkout...</Text>
        <Text style={styles.loadingDesc}>Please do not close the app or lock your screen</Text>
      </View>
    );
  }

  // If payment is completed (success or failure)
  if (paymentResult) {
    const isSuccess = paymentResult.status === 'success';
    return (
      <View style={styles.resultContainer}>
        <View style={[styles.resultCard, Shadow.lg]}>
          <View style={[styles.resultIconBg, { backgroundColor: isSuccess ? Colors.income + '20' : Colors.error + '20' }]}>
            <MaterialCommunityIcons
              name={isSuccess ? 'check-decagram' : 'alert-decagram'}
              size={64}
              color={isSuccess ? Colors.income : Colors.error}
            />
          </View>
          
          <Text style={styles.resultTitle}>
            {isSuccess ? 'Upgrade Successful!' : 'Payment Failed'}
          </Text>
          <Text style={styles.resultDesc}>
            {isSuccess
              ? 'Thank you for upgrading to Antigravity Premium. All features are now unlocked!'
              : 'There was an error communicating with your gateway processor. Please check details.'}
          </Text>

          <View style={styles.receiptContainer}>
            <View style={styles.receiptRow}>
              <Text style={styles.receiptLabel}>Transaction Amount</Text>
              <Text style={styles.receiptVal}>${paymentResult.amount.toFixed(2)}</Text>
            </View>
            <View style={styles.receiptRow}>
              <Text style={styles.receiptLabel}>Payment Method</Text>
              <Text style={styles.receiptVal}>{getMethodName(paymentResult.method)}</Text>
            </View>
            <View style={styles.receiptRow}>
              <Text style={styles.receiptLabel}>Reference ID</Text>
              <Text style={styles.receiptVal} numberOfLines={1}>{paymentResult.reference || 'N/A'}</Text>
            </View>
          </View>

          {isSuccess ? (
            <PrimaryButton
              title="Go to Dashboard"
              onPress={() => {
                resetPaymentState();
                navigation.navigate('Dashboard');
              }}
              style={styles.resultBtn}
            />
          ) : (
            <PrimaryButton
              title="Try Again"
              onPress={resetPaymentState}
              style={StyleSheet.flatten([styles.resultBtn, { backgroundColor: Colors.error }])}
            />
          )}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <GradientHeader
        title="Upgrade App"
        subtitle="Go Premium"
        leftIcon="menu"
        onLeftPress={() => navigation.openDrawer()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Pitch Card */}
        <View style={[styles.pitchCard, Shadow.sm]}>
          <Text style={styles.pitchPre}>UNLOCK UNLIMITED POWER</Text>
          <Text style={styles.pitchTitle}>Antigravity Premium</Text>
          <Text style={styles.pitchPrice}>$9.99<Text style={styles.pitchPeriod}>/month</Text></Text>
          
          <View style={styles.pitchDivider} />
          
          {/* Features */}
          <View style={styles.features}>
            <View style={styles.featureItem}>
              <MaterialCommunityIcons name="check-circle" size={20} color={Colors.primary} />
              <Text style={styles.featureText}>Unlimited Real-time AI Insights</Text>
            </View>
            <View style={styles.featureItem}>
              <MaterialCommunityIcons name="check-circle" size={20} color={Colors.primary} />
              <Text style={styles.featureText}>Detailed PDF & Excel Budget Reports</Text>
            </View>
            <View style={styles.featureItem}>
              <MaterialCommunityIcons name="check-circle" size={20} color={Colors.primary} />
              <Text style={styles.featureText}>Advanced Category Analytics Charts</Text>
            </View>
            <View style={styles.featureItem}>
              <MaterialCommunityIcons name="check-circle" size={20} color={Colors.primary} />
              <Text style={styles.featureText}>Auto cloud sync & multi-device login</Text>
            </View>
          </View>
        </View>

        {/* Method Select */}
        <Text style={styles.methodHeader}>Select Payment Method</Text>

        {/* Methods Stack */}
        <View style={styles.methodsStack}>
          {/* Stripe Card */}
          <TouchableOpacity
            style={[styles.methodItem, selectedMethod === 'stripe' && styles.methodItemActive]}
            onPress={() => setSelectedMethod('stripe')}
            activeOpacity={0.8}
          >
            <View style={styles.methodLeft}>
              <MaterialCommunityIcons name="credit-card" size={24} color={selectedMethod === 'stripe' ? Colors.primary : Colors.textSecondary} />
              <Text style={[styles.methodText, selectedMethod === 'stripe' && styles.methodTextActive]}>Stripe Checkout</Text>
            </View>
            <View style={[styles.radio, selectedMethod === 'stripe' && styles.radioActive]}>
              {selectedMethod === 'stripe' && <View style={styles.radioDot} />}
            </View>
          </TouchableOpacity>

          {/* EasyPaisa Wallet */}
          <TouchableOpacity
            style={[styles.methodItem, selectedMethod === 'easypaisa' && styles.methodItemActive]}
            onPress={() => setSelectedMethod('easypaisa')}
            activeOpacity={0.8}
          >
            <View style={styles.methodLeft}>
              <MaterialCommunityIcons name="wallet-giftcard" size={24} color={selectedMethod === 'easypaisa' ? Colors.primary : Colors.textSecondary} />
              <Text style={[styles.methodText, selectedMethod === 'easypaisa' && styles.methodTextActive]}>EasyPaisa Wallet</Text>
            </View>
            <View style={[styles.radio, selectedMethod === 'easypaisa' && styles.radioActive]}>
              {selectedMethod === 'easypaisa' && <View style={styles.radioDot} />}
            </View>
          </TouchableOpacity>

          {/* JazzCash Wallet */}
          <TouchableOpacity
            style={[styles.methodItem, selectedMethod === 'jazzcash' && styles.methodItemActive]}
            onPress={() => setSelectedMethod('jazzcash')}
            activeOpacity={0.8}
          >
            <View style={styles.methodLeft}>
              <MaterialCommunityIcons name="wallet" size={24} color={selectedMethod === 'jazzcash' ? Colors.primary : Colors.textSecondary} />
              <Text style={[styles.methodText, selectedMethod === 'jazzcash' && styles.methodTextActive]}>JazzCash Wallet</Text>
            </View>
            <View style={[styles.radio, selectedMethod === 'jazzcash' && styles.radioActive]}>
              {selectedMethod === 'jazzcash' && <View style={styles.radioDot} />}
            </View>
          </TouchableOpacity>
        </View>

        {/* Action Button */}
        <PrimaryButton
          title={`Pay $${paymentAmount.toFixed(2)} Now`}
          onPress={handlePay}
          style={styles.payBtn}
        />
        
        <Text style={styles.disclaimerText}>
          Checkout is a client side sandbox simulation. No real money will be deducted from your bank accounts or wallets.
        </Text>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  pitchCard: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    marginBottom: Spacing.lg,
  },
  pitchPre: {
    ...Typography.captionMedium,
    color: Colors.primary,
    letterSpacing: 1,
  },
  pitchTitle: {
    ...Typography.h2,
    color: Colors.text,
    marginTop: Spacing.xxs,
  },
  pitchPrice: {
    ...Typography.number,
    color: Colors.text,
    fontSize: 32,
    marginTop: Spacing.xs,
  },
  pitchPeriod: {
    ...Typography.bodySmall,
    color: Colors.textMuted,
  },
  pitchDivider: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginVertical: Spacing.md,
  },
  features: {
    gap: Spacing.sm,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  featureText: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
  },
  methodHeader: {
    ...Typography.bodySmallMedium,
    color: Colors.text,
    marginBottom: Spacing.sm,
    marginTop: Spacing.md,
  },
  methodsStack: {
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  methodItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.card,
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  methodItemActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryFaded,
  },
  methodLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  methodText: {
    ...Typography.bodySmallMedium,
    color: Colors.textSecondary,
  },
  methodTextActive: {
    color: Colors.primary,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: Colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioActive: {
    borderColor: Colors.primary,
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.primary,
  },
  payBtn: {
    marginTop: Spacing.md,
  },
  disclaimerText: {
    ...Typography.caption,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: Spacing.lg,
    lineHeight: 16,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xxl,
    gap: Spacing.md,
  },
  loadingTitle: {
    ...Typography.h3,
    color: Colors.text,
    marginTop: Spacing.lg,
  },
  loadingDesc: {
    ...Typography.bodySmall,
    color: Colors.textMuted,
    textAlign: 'center',
  },
  resultContainer: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  resultCard: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.xxl,
    padding: Spacing.xl,
    alignItems: 'center',
  },
  resultIconBg: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  resultTitle: {
    ...Typography.h2,
    color: Colors.text,
    textAlign: 'center',
  },
  resultDesc: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
    marginTop: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  receiptContainer: {
    width: '100%',
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.xxl,
    gap: Spacing.sm,
  },
  receiptRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  receiptLabel: {
    ...Typography.caption,
    color: Colors.textMuted,
  },
  receiptVal: {
    ...Typography.captionMedium,
    color: Colors.text,
    maxWidth: '60%',
  },
  resultBtn: {
    width: '100%',
  },
});
