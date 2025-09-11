// // FILE: src/screens/Auth/SignUpScreen.tsx
// import React, { useEffect, useState } from 'react';
// import {
//   View,
//   Text,
//   TextInput,
//   StyleSheet,
//   KeyboardAvoidingView,
//   Platform,
//   Pressable,
//   ScrollView,
//   Alert,
// } from 'react-native';
// import { colors } from '../theme/colors';
// import { GradientButton } from '../components/GradientButton';
// import { useAuth } from '../state/AuthContext';

// // Validation schemas
// const validationRules = {
//   username: {
//     required: true,
//     minLength: 6,
//     maxLength: 20,
//     pattern: /^[a-z0-9_]+$/,
//     message:
//       'Username must be 6-20 characters, lowercase letters, numbers, and underscores only',
//   },
//   email: {
//     required: true,
//     pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
//     message: 'Please enter a valid email address',
//   },
//   password: {
//     required: true,
//     minLength: 8,
//     patterns: [
//       { regex: /[A-Za-z]/, message: 'Must contain at least one letter' },
//       { regex: /\d/, message: 'Must contain at least one number' },
//     ],
//     message: 'Password must be at least 8 characters with 1 letter and 1 number',
//   },
// } as const;

// interface FormData {
//   username: string;
//   email: string;
//   password: string;
//   confirmPassword: string;
// }

// interface ValidationErrors {
//   [key: string]: string[];
// }

// interface TouchedFields {
//   [key: string]: boolean;
// }

// // Validation functions
// const validateField = (
//   fieldName: keyof FormData,
//   value: string,
//   formData?: FormData
// ): string[] => {
//   const errors: string[] = [];
  
//   const rules = validationRules[fieldName as keyof typeof validationRules];

//   if (!rules) {
//     return errors;
//   }

//   // Required validation
//   if (rules.required && (!value || value.trim().length === 0)) {
//     const msg = `${fieldName.charAt(0).toUpperCase() + fieldName.slice(1)} is required`;
//     errors.push(msg);
//     return errors;
//   }

//   if (!value || value.trim().length === 0) {
//     return errors;
//   }

//   // Length validations
//   if ('minLength' in rules && typeof rules.minLength === 'number' && value.length < rules.minLength) {
//     errors.push(`Minimum ${rules.minLength} characters required`);
//   }

//   if ('maxLength' in rules && typeof rules.maxLength === 'number' && value.length > rules.maxLength) {
//     errors.push(`Maximum ${rules.maxLength} characters allowed`);
//   }

//   // Pattern validation
//   if ('pattern' in rules && rules.pattern && !rules.pattern.test(value)) {
//     errors.push(rules.message || 'Invalid format');
//   }

//   // Multiple pattern validation (for password)
//   if ('patterns' in rules && Array.isArray(rules.patterns)) {
//     rules.patterns.forEach((patternRule: { regex: RegExp; message: string }) => {
//       if (!patternRule.regex.test(value)) {
//         errors.push(patternRule.message);
//       }
//     });
//   }

//   // Special case for confirm password
//   if (fieldName === 'confirmPassword' && formData) {
//     if (value !== formData.password) {
//       errors.push('Passwords do not match');
//     }
//   }

//   return errors;
// };

// const validateForm = (formData: FormData): ValidationErrors => {
//   const errors: ValidationErrors = {};

//   (Object.keys(formData) as Array<keyof FormData>).forEach((field) => {
//     const fieldErrors = validateField(field, formData[field], formData);
//     if (fieldErrors.length > 0) {
//       errors[field] = fieldErrors;
//     }
//   });

//   return errors;
// };

// interface SignUpScreenProps {
//   navigation: {
//     replace: (screen: string) => void;
//   };
// }

// export default function SignUpScreen({ navigation }: SignUpScreenProps) {
//   const { signUp, checkUsername } = useAuth();

//   // Form state
//   const [formData, setFormData] = useState<FormData>({
//     username: '',
//     email: '',
//     password: '',
//     confirmPassword: '',
//   });

//   // Validation state
//   const [errors, setErrors] = useState<ValidationErrors>({});
//   const [touched, setTouched] = useState<TouchedFields>({});

//   // UI state
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [isCheckingUsername, setIsCheckingUsername] = useState(false);
//   const [isUsernameAvailable, setIsUsernameAvailable] = useState<boolean | null>(null);

//   // Handle input changes
//   const handleInputChange = (field: keyof FormData, value: string) => {
//     setFormData((prev) => ({ ...prev, [field]: value }));

//     // Clear username availability when username changes
//     if (field === 'username') {
//       setIsUsernameAvailable(null);
//     }

//     // Real-time validation for touched fields
//     if (touched[field]) {
//       const fieldErrors = validateField(field, value, { ...formData, [field]: value });
//       setErrors((prev) => ({
//         ...prev,
//         [field]: fieldErrors,
//       }));
//     }
//   };

//   // Handle input blur (mark field as touched)
//   const handleInputBlur = (field: keyof FormData) => {
//     setTouched((prev) => ({ ...prev, [field]: true }));

//     // Validate field on blur
//     const fieldErrors = validateField(field, formData[field], formData);
//     setErrors((prev) => ({
//       ...prev,
//       [field]: fieldErrors,
//     }));
//   };

//   // Debounced username availability check
//   useEffect(() => {
//     const checkUsernameAvailability = async () => {
//       const username = formData.username.trim().toLowerCase();

//       if (!username || validateField('username', username).length > 0) {
//         setIsUsernameAvailable(null);
//         return;
//       }

//       setIsCheckingUsername(true);

//       try {
//         const result = await checkUsername(username);
//         setIsUsernameAvailable(result.available);
//       } catch (err) {
//         setIsUsernameAvailable(null);
//       } finally {
//         setIsCheckingUsername(false);
//       }
//     };

//     const timeoutId = setTimeout(checkUsernameAvailability, 500);
//     return () => clearTimeout(timeoutId);
//   }, [formData.username, checkUsername]);

//   // Check if form is valid
//   const isFormValid = (): boolean => {
//     const validationErrors = validateForm(formData);
//     return Object.keys(validationErrors).length === 0 && isUsernameAvailable === true;
//   };

//   // Handle form submission
//   const handleSubmit = async () => {
//     // Mark all fields as touched
//     const allTouched = Object.keys(formData).reduce((acc, key) => {
//       acc[key] = true;
//       return acc;
//     }, {} as TouchedFields);
//     setTouched(allTouched);

//     // Validate entire form
//     const validationErrors = validateForm(formData);
//     setErrors(validationErrors);
    
//     if (Object.keys(validationErrors).length > 0) {
//       Alert.alert('Validation Error', 'Please fix all errors before submitting');
//       return;
//     }

//     // Check username availability
//     if (isUsernameAvailable !== true) {
//       Alert.alert('Username Error', 'Please choose an available username');
//       return;
//     }

//     setIsSubmitting(true);

//     try {
//       await signUp(
//         formData.username.trim().toLowerCase(),
//         formData.email.trim().toLowerCase(),
//         formData.password
//       );
//     } catch (err: any) {
//       Alert.alert(
//         'Sign Up Failed',
//         err?.message || 'An error occurred during sign up. Please try again.'
//       );
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   // Render field with validation
//   const renderField = (
//     field: keyof FormData,
//     label: string,
//     placeholder: string,
//     extraProps: any = {}
//   ) => {
//     const hasErrors = touched[field] && !!errors[field] && errors[field].length > 0;

//     return (
//       <View style={styles.fieldContainer}>
//         <Text style={styles.label}>{label}</Text>
//         <TextInput
//           style={[styles.input, hasErrors && styles.inputError]}
//           value={formData[field]}
//           onChangeText={(value) => handleInputChange(field, value)}
//           onBlur={() => handleInputBlur(field)}
//           placeholder={placeholder}
//           placeholderTextColor={colors.textMuted}
//           autoCapitalize="none"
//           autoCorrect={false}
//           {...extraProps}
//         />

//         {/* Username availability indicator */}
//         {field === 'username' && formData.username && (
//           <Text style={styles.hint}>
//             {isCheckingUsername
//               ? 'Checking availability...'
//               : isUsernameAvailable === true
//               ? '✓ Available'
//               : isUsernameAvailable === false
//               ? '✗ Username taken'
//               : 'Use 6–20 chars: a–z, 0–9, _'}
//           </Text>
//         )}

//         {/* Password requirements */}
//         {field === 'password' && !hasErrors && formData.password && (
//           <Text style={styles.hint}>Min 8 chars, at least 1 letter & 1 number</Text>
//         )}

//         {/* Validation errors */}
//         {hasErrors && (
//           <View style={styles.errorContainer}>
//             {errors[field].map((errMsg, index) => (
//               <Text key={index} style={styles.error}>
//                 • {errMsg}
//               </Text>
//             ))}
//           </View>
//         )}
//       </View>
//     );
//   };

//   return (
//     <KeyboardAvoidingView
//       behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
//       style={styles.container}
//     >
//       <ScrollView
//         contentContainerStyle={styles.scrollContent}
//         keyboardShouldPersistTaps="handled"
//       >
//         <Text style={styles.title}>Create your account</Text>

//         {renderField('username', 'Username', 'your_name')}

//         {renderField('email', 'Email', 'you@example.com', {
//           keyboardType: 'email-address',
//         })}

//         {renderField('password', 'Password', '••••••••', {
//           secureTextEntry: true,
//         })}

//         {renderField('confirmPassword', 'Confirm Password', '••••••••', {
//           secureTextEntry: true,
//         })}

//         <GradientButton
//           title={isSubmitting ? 'Creating Account...' : 'Create Account'}
//           onPress={handleSubmit}
//           disabled={!isFormValid() || isSubmitting}
//           style={styles.submitButton}
//         />

//         <Pressable
//           onPress={() => navigation.replace('SignIn')}
//           style={styles.signInLink}
//         >
//           <Text style={styles.signInText}>
//             Already have an account?{' '}
//             <Text style={styles.signInTextAccent}>Sign in</Text>
//           </Text>
//         </Pressable>
//       </ScrollView>
//     </KeyboardAvoidingView>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: colors.background,
//   },
//   scrollContent: {
//     flexGrow: 1,
//     paddingHorizontal: 20,
//     paddingTop: 44,
//     paddingBottom: 20,
//   },
//   title: {
//     color: colors.textHigh,
//     fontSize: 28,
//     fontWeight: '800',
//     marginBottom: 32,
//     textAlign: 'center',
//   },
//   fieldContainer: {
//     marginBottom: 20,
//   },
//   label: {
//     color: colors.textSecondary,
//     fontSize: 14,
//     marginBottom: 8,
//     fontWeight: '500',
//   },
//   input: {
//     backgroundColor: colors.surface,
//     color: colors.textHigh,
//     borderRadius: 12,
//     paddingHorizontal: 16,
//     paddingVertical: 14,
//     fontSize: 16,
//     borderWidth: 1,
//     borderColor: 'transparent',
//   },
//   inputError: {
//     borderColor: colors.gradientB_end,
//     borderWidth: 1,
//   },
//   hint: {
//     color: colors.textTertiary,
//     fontSize: 12,
//     marginTop: 6,
//   },
//   errorContainer: {
//     marginTop: 6,
//   },
//   error: {
//     color: colors.gradientB_end,
//     fontSize: 12,
//     lineHeight: 16,
//   },
//   submitButton: {
//     marginTop: 12,
//   },
//   signInLink: {
//     marginTop: 24,
//     alignItems: 'center',
//   },
//   signInText: {
//     color: colors.textSecondary,
//     fontSize: 14,
//   },
//   signInTextAccent: {
//     color: colors.navIconActive,
//     fontWeight: '600',
//   },
// });

// FILE: src/screens/Auth/SignUpScreen.tsx
import React, { useEffect, useState, useRef, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Alert,
} from 'react-native';
import { colors } from '../theme/colors';
import { GradientButton } from '../components/GradientButton';
import { useAuth } from '../state/AuthContext';

// Validation schemas
const validationRules = {
  username: {
    required: true,
    minLength: 6,
    maxLength: 20,
    pattern: /^[a-z0-9_]+$/,
    message:
      'Username must be 6-20 characters, lowercase letters, numbers, and underscores only',
  },
  email: {
    required: true,
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    message: 'Please enter a valid email address',
  },
  password: {
    required: true,
    minLength: 8,
    patterns: [
      { regex: /[A-Za-z]/, message: 'Must contain at least one letter' },
      { regex: /\d/, message: 'Must contain at least one number' },
    ],
    message: 'Password must be at least 8 characters with 1 letter and 1 number',
  },
} as const;

interface FormData {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
}

interface ValidationErrors {
  [key: string]: string[];
}

interface TouchedFields {
  [key: string]: boolean;
}

// Validation helpers
const validateField = (
  fieldName: keyof FormData,
  value: string,
  formData?: FormData
): string[] => {
  const errors: string[] = [];
  const rules = validationRules[fieldName as keyof typeof validationRules];
  
  if (!rules) return errors;

  // Required validation
  if (rules.required && (!value || value.trim().length === 0)) {
    const msg = `${fieldName.charAt(0).toUpperCase() + fieldName.slice(1)} is required`;
    errors.push(msg);
    return errors;
  }

  if (!value || value.trim().length === 0) return errors;

  // Length validations
  if ('minLength' in rules && typeof rules.minLength === 'number' && value.length < rules.minLength) {
    errors.push(`Minimum ${rules.minLength} characters required`);
  }
  if ('maxLength' in rules && typeof rules.maxLength === 'number' && value.length > rules.maxLength) {
    errors.push(`Maximum ${rules.maxLength} characters allowed`);
  }

  // Pattern validation
  if ('pattern' in rules && rules.pattern && !rules.pattern.test(value)) {
    errors.push(rules.message || 'Invalid format');
  }

  // Multiple pattern validation (for password)
  if ('patterns' in rules && Array.isArray(rules.patterns)) {
    rules.patterns.forEach((patternRule: { regex: RegExp; message: string }) => {
      if (!patternRule.regex.test(value)) errors.push(patternRule.message);
    });
  }

  // Special case for confirm password
  if (fieldName === 'confirmPassword' && formData) {
    if (value !== formData.password) errors.push('Passwords do not match');
  }

  return errors;
};

const validateForm = (formData: FormData): ValidationErrors => {
  const errors: ValidationErrors = {};
  (Object.keys(formData) as Array<keyof FormData>).forEach((field) => {
    const fieldErrors = validateField(field, formData[field], formData);
    if (fieldErrors.length > 0) errors[field] = fieldErrors;
  });
  return errors;
};

interface SignUpScreenProps {
  navigation: { replace: (screen: string) => void };
}

export default function SignUpScreen({ navigation }: SignUpScreenProps) {
  const { signUp, checkUsername } = useAuth();

  // Refs for field navigation
  const usernameRef = useRef<TextInput>(null);
  const emailRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);
  const confirmPasswordRef = useRef<TextInput>(null);

  // Form state
  const [formData, setFormData] = useState<FormData>({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  // Validation state
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [touched, setTouched] = useState<TouchedFields>({});

  // UI state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCheckingUsername, setIsCheckingUsername] = useState(false);
  const [isUsernameAvailable, setIsUsernameAvailable] = useState<boolean | null>(null);

  // Field validation status
  const isUsernameFormatValid = useMemo(
    () => validateField('username', formData.username).length === 0,
    [formData.username]
  );

  const isUsernameFullyValid = useMemo(
    () => isUsernameFormatValid && isUsernameAvailable === true,
    [isUsernameFormatValid, isUsernameAvailable]
  );

  const isEmailValid = useMemo(
    () => validateField('email', formData.email).length === 0,
    [formData.email]
  );

  const isPasswordValid = useMemo(
    () => validateField('password', formData.password).length === 0,
    [formData.password]
  );

  const isConfirmPasswordValid = useMemo(
    () => validateField('confirmPassword', formData.confirmPassword, formData).length === 0,
    [formData.confirmPassword, formData.password]
  );

  // Progressive field enabling
  const canEditEmail = isUsernameFullyValid;
  const canEditPassword = canEditEmail && isEmailValid;
  const canEditConfirm = canEditPassword && isPasswordValid;

  // Handle input changes
  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    if (field === 'username') {
      setIsUsernameAvailable(null); // reset availability when username changes
    }

    // Real-time validation for touched fields
    if (touched[field]) {
      const updatedFormData = { ...formData, [field]: value };
      const fieldErrors = validateField(field, value, updatedFormData);
      setErrors((prev) => ({ ...prev, [field]: fieldErrors }));
    }

    // Keep confirm password re-validated as password changes
    if (field === 'password' && touched.confirmPassword && formData.confirmPassword) {
      const confirmPasswordErrors = validateField(
        'confirmPassword',
        formData.confirmPassword,
        { ...formData, [field]: value }
      );
      setErrors((prev) => ({ ...prev, confirmPassword: confirmPasswordErrors }));
    }
  };

  // Handle input blur
  const handleInputBlur = (field: keyof FormData) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const currentFormData = { ...formData };
    const fieldErrors = validateField(field, currentFormData[field], currentFormData);
    setErrors((prev) => ({ ...prev, [field]: fieldErrors }));
  };

  // Auto-focus to next field when previous becomes valid
  useEffect(() => {
    if (isUsernameFullyValid && canEditEmail && formData.email === '' && touched.username) {
      setTimeout(() => emailRef.current?.focus(), 100);
    }
  }, [isUsernameFullyValid, canEditEmail, formData.email, touched.username]);

  useEffect(() => {
    if (canEditPassword && isEmailValid && formData.password === '' && touched.email) {
      setTimeout(() => passwordRef.current?.focus(), 100);
    }
  }, [canEditPassword, isEmailValid, formData.password, touched.email]);

  useEffect(() => {
    if (canEditConfirm && isPasswordValid && formData.confirmPassword === '' && touched.password) {
      setTimeout(() => confirmPasswordRef.current?.focus(), 100);
    }
  }, [canEditConfirm, isPasswordValid, formData.confirmPassword, touched.password]);

  // Handle "Next" button on keyboard
  const handleSubmitEditing = (currentField: keyof FormData) => {
    handleInputBlur(currentField);

    if (currentField === 'username' && canEditEmail) {
      emailRef.current?.focus();
    } else if (currentField === 'email' && canEditPassword) {
      passwordRef.current?.focus();
    } else if (currentField === 'password' && canEditConfirm) {
      confirmPasswordRef.current?.focus();
    }
  };

  // Debounced username availability check
  useEffect(() => {
    const checkUsernameAvailability = async () => {
      const username = formData.username.trim().toLowerCase();

      // Only check availability if format validation passes
      if (!username || !isUsernameFormatValid) {
        setIsUsernameAvailable(null);
        return;
      }

      setIsCheckingUsername(true);
      try {
        const result = await checkUsername(username);
        setIsUsernameAvailable(result.available);
      } catch (error) {
        console.error('Username check failed:', error);
        setIsUsernameAvailable(null);
      } finally {
        setIsCheckingUsername(false);
      }
    };

    const timeoutId = setTimeout(checkUsernameAvailability, 800);
    return () => clearTimeout(timeoutId);
  }, [formData.username, isUsernameFormatValid, checkUsername]);

  // Form-level validity
  const isFormValid = (): boolean => {
    const validationErrors = validateForm(formData);
    return (
      Object.keys(validationErrors).length === 0 &&
      isUsernameAvailable === true
    );
  };

  // Submit handler
  const handleSubmit = async () => {
    // Mark all fields as touched
    const allTouched = (Object.keys(formData) as Array<keyof FormData>)
      .reduce((acc, key) => ({ ...acc, [key]: true }), {} as TouchedFields);
    setTouched(allTouched);

    const validationErrors = validateForm(formData);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      Alert.alert('Validation Error', 'Please fix all errors before submitting');
      return;
    }

    if (isUsernameAvailable !== true) {
      Alert.alert('Username Error', 'Please choose an available username');
      return;
    }

    setIsSubmitting(true);
    try {
      await signUp(
        formData.username.trim().toLowerCase(),
        formData.email.trim().toLowerCase(),
        formData.password
      );
    } catch (err: any) {
      Alert.alert(
        'Sign Up Failed',
        err?.message || 'An error occurred during sign up. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Get field status for styling
  const getFieldStatus = (field: keyof FormData) => {
    const hasErrors = touched[field] && !!errors[field] && errors[field].length > 0;
    const isValid = 
      field === 'username' ? isUsernameFullyValid :
      field === 'email' ? isEmailValid :
      field === 'password' ? isPasswordValid :
      isConfirmPasswordValid;
    
    return { hasErrors, isValid, isTouched: touched[field] };
  };

  // Render field with validation and progressive enabling
  const renderField = (
    field: keyof FormData,
    label: string,
    placeholder: string,
    extraProps: any = {}
  ) => {
    const { hasErrors, isValid, isTouched } = getFieldStatus(field);

    // Determine editability based on progressive validation
    const editable =
      field === 'username' ? true :
      field === 'email' ? canEditEmail :
      field === 'password' ? canEditPassword :
      canEditConfirm;

    const nextReturnKey =
      field === 'username' ? (canEditEmail ? 'next' : 'done') :
      field === 'email' ? (canEditPassword ? 'next' : 'done') :
      field === 'password' ? (canEditConfirm ? 'next' : 'done') :
      'done';

    return (
      <View style={styles.fieldContainer}>
        <Text style={[
          styles.label,
          !editable && styles.labelDisabled,
          isValid && isTouched && styles.labelValid
        ]}>
          {label} {isValid && isTouched && '✓'}
        </Text>

        <TextInput
          ref={
            field === 'username' ? usernameRef :
            field === 'email' ? emailRef :
            field === 'password' ? passwordRef :
            confirmPasswordRef
          }
          style={[
            styles.input,
            hasErrors && styles.inputError,
            !editable && styles.inputDisabled,
            isValid && isTouched && styles.inputValid
          ]}
          value={formData[field]}
          onChangeText={(value) => handleInputChange(field, value)}
          onBlur={() => handleInputBlur(field)}
          onFocus={() => {
            if (errors[field]?.length) {
              setErrors((prev) => ({ ...prev, [field]: [] }));
            }
          }}
          placeholder={editable ? placeholder : `Complete previous fields first`}
          placeholderTextColor={editable ? colors.textMuted : colors.textTertiary}
          autoCapitalize="none"
          autoCorrect={false}
          blurOnSubmit={false}
          editable={editable}
          selectTextOnFocus={editable}
          returnKeyType={nextReturnKey as any}
          onSubmitEditing={() => handleSubmitEditing(field)}
          {...extraProps}
        />

        {/* Username availability indicator */}
        {field === 'username' && formData.username && (
          <Text style={[
            styles.hint,
            isCheckingUsername && styles.hint,
            isUsernameAvailable === true && styles.successHint,
            isUsernameAvailable === false && styles.errorHint,
          ]}>
            {isCheckingUsername
              ? 'Checking availability...'
              : isUsernameAvailable === true
              ? '✓ Username available'
              : isUsernameAvailable === false
              ? '✗ Username already taken'
              : 'Enter 6-20 characters: lowercase, numbers, underscores only'}
          </Text>
        )}

        {/* Password requirements hint */}
        {field === 'password' && !hasErrors && formData.password && editable && (
          <Text style={styles.hint}>
            Must be 8+ characters with at least 1 letter and 1 number
          </Text>
        )}

        {/* Confirm password matching indicator */}
        {field === 'confirmPassword' && formData.confirmPassword && editable && !hasErrors && (
          <Text style={[
            styles.hint,
            formData.confirmPassword === formData.password ? styles.successHint : styles.errorHint
          ]}>
            {formData.confirmPassword === formData.password ? '✓ Passwords match' : '✗ Passwords do not match'}
          </Text>
        )}

        {/* Field disabled message
        {!editable && (
          <Text style={styles.disabledHint}>
            {field === 'email' :
             field === 'password' ? 'Complete email validation first' :
             'Complete password validation first'}
          </Text>
        )} */}

        {/* Validation errors */}
        {hasErrors && editable && (
          <View style={styles.errorContainer}>
            {errors[field].map((errMsg, index) => (
              <Text key={index} style={styles.error}>
                • {errMsg}
              </Text>
            ))}
          </View>
        )}
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>Create your account</Text>

        {renderField('username', 'Username', 'your_username')}

        {renderField('email', 'Email', 'you@example.com', {
          keyboardType: 'email-address',
        })}

        {renderField('password', 'Password', '••••••••', {
          secureTextEntry: true,
        })}

        {renderField('confirmPassword', 'Confirm Password', '••••••••', {
          secureTextEntry: true,
        })}

        <GradientButton
          title={isSubmitting ? 'Creating Account...' : 'Create Account'}
          onPress={handleSubmit}
          disabled={!isFormValid() || isSubmitting}
          style={styles.submitButton}
        />

        <Pressable
          onPress={() => navigation.replace('SignIn')}
          style={styles.signInLink}
        >
          <Text style={styles.signInText}>
            Already have an account?{' '}
            <Text style={styles.signInTextAccent}>Sign in</Text>
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 44,
    paddingBottom: 20,
  },
  title: {
    color: colors.textHigh,
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 32,
    textAlign: 'center',
  },
  fieldContainer: {
    marginBottom: 20,
  },
  label: {
    color: colors.textSecondary,
    fontSize: 14,
    marginBottom: 8,
    fontWeight: '500',
  },
  labelDisabled: {
    color: colors.textTertiary,
    opacity: 0.6,
  },
  labelValid: {
    color: colors.navIconActive,
  },
  input: {
    backgroundColor: colors.surface,
    color: colors.textHigh,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  inputError: {
    borderColor: colors.gradientB_end,
    borderWidth: 1,
  },
  inputDisabled: {
    backgroundColor: colors.surface,
    opacity: 0.5,
    color: colors.textTertiary,
  },
  inputValid: {
    borderColor: colors.navIconActive,
    borderWidth: 1,
  },
  hint: {
    color: colors.textTertiary,
    fontSize: 12,
    marginTop: 6,
  },
  successHint: {
    color: colors.navIconActive,
  },
  errorHint: {
    color: colors.gradientB_end,
  },
  warningHint: {
    color: '#FFA500', // Orange color for warnings
  },
  debugHint: {
    color: '#888',
    fontSize: 10,
    marginTop: 2,
    fontFamily: 'monospace',
  },
  disabledHint: {
    color: colors.textTertiary,
    fontSize: 12,
    marginTop: 6,
    fontStyle: 'italic',
  },
  errorContainer: {
    marginTop: 6,
  },
  error: {
    color: colors.gradientB_end,
    fontSize: 12,
    lineHeight: 16,
  },
  submitButton: {
    marginTop: 12,
  },
  signInLink: {
    marginTop: 24,
    alignItems: 'center',
  },
  signInText: {
    color: colors.textSecondary,
    fontSize: 14,
  },
  signInTextAccent: {
    color: colors.navIconActive,
    fontWeight: '600',
  },
});