import { useNavigation } from "@react-navigation/native";
import React, { useState } from "react";
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { supabase } from "../../api/supabaseClient";
import { useError } from "../../context/ErrorContext";
import { useUser } from "../../context/UserContext";
// Replace 'RootStackParamList' with your actual stack param list
type RootStackParamList = {
  UserPreference: undefined;
  StudentOnboard1: undefined;
};

const FreelancerLogin = () => {
  const navigation = useNavigation();

  const { setError, clearError } = useError();
  const { setUser, clearUser } = useUser();
  const [email, setEmail] = useState("max910payne@gmail.com");
  const [password, setPassword] = useState("asd123456");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    try {
      // Authenticate with Supabase
      const { data: authData, error: authError } =
        await supabase.auth.signInWithPassword({
          email,
          password,
        });

      console.log(authData, authError);
      if (authError || !authData?.user) {
        // Authentication failed
        clearUser();
        // navigation.navigate("TryAgainScreen" as never);
        setError(
          authError?.message ?? "An unknown authentication error occurred."
        );
        return;
      }

      const user = authData.user;

      // Verify vetting status from vettingapplications table
      const { data: profile, error: profileError } = await supabase
        .from("student_profiles")
        .select("*")
        .eq("authId", user.id)
        .single();

      // const { data: vettingData, error: vettingError } = await supabase
      //   .from("vettingapplications")
      //   .select("*")
      //   .eq("email", user.email)
      //   .single();
      console.log(profile, profileError);
      if (!profile) {
        // if (vettingData.status !== "accepted") {
        await supabase.auth.signOut();
        clearUser();
        // navigation.navigate("TryAgainScreen" as never);
        console.log("The user is not accepted!!");
        setError("The user is not accepted!!");
        return;
      } else if (profileError) {
        // navigation.navigate("TryAgainScreen" as never);
        console.log(`Supabase Error at login: ${profileError}`);
        setError(profileError.message);
        await supabase.auth.signOut();
        clearUser();
      }

      setUser(email, "student", user.id);
      console.log("all good?");
      navigation.navigate("StudentOnboard1" as never);
    } catch (e) {
      // Unexpected error
      console.error(e);
      if (e instanceof Error) {
        setError(e.message);
      } else {
        setError("An unexpected error occurred.");
      }
      await supabase.auth.signOut().catch(() => {});
      clearUser();
      // navigation.navigate("TryAgainScreen" as never);
    } finally {
      console.log("finally");
      setLoading(false);
    }
  };
  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Back Button */}
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.navigate("UserPreference" as never)}
          >
            <Text style={styles.backButtonText}>Back</Text>
          </TouchableOpacity>

          {/* Spacer */}
          <View style={{ height: 100 }} />

          {/* Title */}
          <Text style={styles.title}>Member Login</Text>

          {/* Subtitle */}
          <Text style={styles.subtitle}>
            Ensure that these credentials match the ones you used to get
            verified on the website.
          </Text>

          {/* Login Card */}
          <View style={styles.card}>
            {/* Centered Logo Circle */}
            <View style={styles.logoCircleWrapper}>
              <View style={styles.logoCircle}>
                <Text style={styles.logoText}>hustlr</Text>
              </View>
            </View>

            {/* Email Input */}
            <View style={{ width: "100%", marginTop: 48 }}>
              <TextInput
                value={email}
                onChangeText={setEmail}
                style={styles.input}
                placeholder="Email"
                placeholderTextColor="#fff"
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            {/* Password Input with See/Unsee */}
            <View style={{ width: "100%", position: "relative" }}>
              <TextInput
                value={password}
                onChangeText={setPassword}
                style={[
                  styles.input,
                  {
                    marginBottom: 28,
                    fontFamily: "font-regular",
                    paddingRight: 50,
                  },
                ]}
                placeholder="Password"
                placeholderTextColor="#fff"
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity
                style={styles.seeButton}
                onPress={() => setShowPassword((prev) => !prev)}
                activeOpacity={0.7}
              >
                <Text style={{ color: "#fff", fontSize: 14 }}>
                  {showPassword ? "Hide" : "Show"}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Login Button */}
            <TouchableOpacity
              style={[styles.loginButton, loading && { opacity: 0.8 }]}
              onPress={handleLogin}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#111" />
              ) : (
                <Text style={styles.loginButtonText}>Login</Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    paddingHorizontal: 10,
    paddingTop: 75,
    justifyContent: "flex-start",
  },
  backButton: {
    alignSelf: "flex-start",
    backgroundColor: "#444",
    borderRadius: 12,
    paddingVertical: 6,
    paddingHorizontal: 18,
    // marginTop: 50,
    marginLeft: 16,
    marginBottom: -40,
  },
  backButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    fontFamily: "palatino",
  },
  title: {
    fontSize: 32,
    fontFamily: "palatino",
    color: "#fff",
    marginBottom: 20,
    textAlign: "center",
    fontWeight: "400",
  },
  subtitle: {
    fontSize: 16,
    color: "#fff",
    opacity: 0.8,
    marginBottom: 36,
    textAlign: "center",
    paddingHorizontal: 24,
    lineHeight: 22,
    fontFamily: "sans",
  },
  card: {
    backgroundColor: "#111",
    borderRadius: 8,
    padding: 32,
    alignItems: "center",
    marginHorizontal: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.7,
    shadowRadius: 24,
    elevation: 16,
    borderWidth: 1,
    borderColor: "#222",
    marginTop: 30,
    position: "relative",
    overflow: "visible",
  },
  logoCircleWrapper: {
    width: "100%",
    alignItems: "center",
    position: "absolute",
    top: -45,
    left: 33,
    zIndex: 0,
  },
  logoCircle: {
    width: 90,
    height: 90,
    borderRadius: 100,
    backgroundColor: "#111",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#222",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 8,
  },
  logoText: {
    color: "#fff",
    fontSize: 24,
    fontFamily: "font-regular",
    fontWeight: "400",
  },
  input: {
    width: "100%",
    height: 48,
    borderWidth: 0,
    borderRadius: 24,
    paddingHorizontal: 20,
    fontSize: 16,
    marginBottom: 16,
    backgroundColor: "#333",
    color: "#fff",
    fontWeight: "bold",
    fontFamily: "font-regular",
  },
  seeButton: {
    position: "absolute",
    right: 16,
    top: 12,
    padding: 4,
    zIndex: 10,
  },
  loginButton: {
    backgroundColor: "#ddd",
    borderRadius: 24,
    paddingVertical: 12,
    paddingHorizontal: 32,
    alignItems: "center",
    marginTop: 8,
    width: "100%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  loginButtonText: {
    color: "#222",
    fontSize: 16,
    fontWeight: "bold",
    fontFamily: "font-regular",
  },
  rightArrowButton: {
    position: "absolute",
    bottom: 32,
    right: 32,
    backgroundColor: "#333",
    borderRadius: 24,
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  rightArrowText: {
    color: "#fff",
    fontSize: 28,
    fontWeight: "bold",
  },
});

export default FreelancerLogin;
