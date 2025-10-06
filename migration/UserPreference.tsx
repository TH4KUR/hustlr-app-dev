import { NavigationProp, useNavigation } from "@react-navigation/native";
import React from "react";
import {
    Pressable,
    SafeAreaView,
    StyleSheet,
    Text,
    View
} from "react-native";
import { Separator } from "../../components/Separator";

type RootStackParamList = {
  FreelancerLoading: undefined;
  ClientLoading: undefined;
};

export default function UserPreferenceScreen() {
  // useDisableBack();
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();

  return (
    <SafeAreaView style={styles.container}>
      {/* <View style={styles.logoContainer}> */}
      <View style={styles.centerContent}>
        <Text style={styles.logo}>hustlr</Text>
        <Separator
          style={{
            width: "16%",
            marginHorizontal: "auto",
            marginTop: 10,
            marginBottom: 40,
          }}
        />
        <Text style={styles.title}>ready to get back to hustlr?</Text>
        <View style={styles.buttonGroup}>
          <Pressable
            style={styles.optionButton}
            onPress={() => navigation.navigate("FreelancerLoading")}
          >
            <Text style={styles.optionText}>freelancer</Text>
          </Pressable>
          <Pressable
            style={styles.optionButton}
            onPress={() => navigation.navigate("ClientLoading")}
          >
            <Text style={styles.optionText}>client</Text>
          </Pressable>
        </View>
        <Separator
          style={{
            width: "16%",
            marginHorizontal: "auto",
            marginTop: 35,
            marginBottom: 40,
          }}
        />
        <Text style={styles.bottomText}>
          select your account role to proceed
        </Text>
      </View>

      {/* </View> */}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  logo: {
    color: "#fff",
    fontSize: 40,
    fontFamily: "font-regular",
    fontWeight: "400",
    textAlign: "center",
    paddingVertical: 50,
    lineHeight: 40,
  },
  logoContainer: {
    flex: 1,
    justifyContent: "center",
  },
  buttonGroup: {
    width: "100%",
    marginBottom: 40,
    alignItems: "center",
  },
  container: {
    flex: 1,
    height: "auto",
    backgroundColor: "#000",
    justifyContent: "center",
  },
  centerContent: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    // marginBottom: 200,
  },
  title: {
    color: "#fff",
    fontSize: 20,
    fontFamily: "palatino",
    fontWeight: "400",
    textAlign: "center",
    marginBottom: 48,
    lineHeight: 40,
  },
  bottomText: {
    color: "#aaa",
    fontSize: 16,
    fontFamily: "palatino",
    fontWeight: "400",
    textAlign: "center",
    marginBottom: 48,
    lineHeight: 40,
  },
  optionButton: {
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 48,
    marginVertical: 10,
    width: 220,
    alignItems: "center",
  },
  optionText: {
    color: "#000",
    fontSize: 20,
    fontFamily: "palatino",
    fontWeight: "400",
  },
});
