import React from "react";
import {
    Dimensions,
    Pressable,
    SafeAreaView,
    StyleSheet,
    Text,
    View
} from "react-native";

let { height } = Dimensions.get("window");
// height = height - 100; // Adjust for status bar height
export default function HomeScreen({ navigation }: any) {
  // useDisableBack(); // Commented out since it's already present
  return (
    <SafeAreaView style={styles.container}>
      {/* Centered "welcome to" and "hustlr" */}
      <View style={styles.centerContainer}>
        <Text style={styles.welcome}>welcome to</Text>
        <Text style={styles.title}>hustlr</Text>
      </View>
      {/* Bottom half: subtitle */}
      <View style={styles.bottomHalf}>
        <Text style={styles.subtitle}>
          real opportunities{"\n"}for real hustlers
        </Text>
        {/* Button at the bottom */}
      </View>
      <View style={{ display: "flex", marginBottom: 50 }}>
        <Pressable
          style={styles.button}
          onPress={() => navigation.navigate("UserPreference")}
        >
          <Text style={styles.buttonText}>
            let’s get started <Text style={styles.arrow}>→</Text>
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    justifyContent: "flex-end",
  },
  centerContainer: {
    position: "absolute",
    top: height * 0.3, // Adjust for vertical centering
    width: "100%",
    alignItems: "center",
  },
  welcome: {
    color: "#fff",
    fontSize: 28,
    fontFamily: "palatino",
    fontWeight: "400",
    marginBottom: 8,
  },
  title: {
    color: "#fff",
    fontSize: 48,
    fontFamily: "font-bold",
    fontWeight: "500",
    marginBottom: 0,
  },
  bottomHalf: {
    flex: 1,
    justifyContent: "flex-end",
    alignItems: "center",
    marginBottom: 200, // Space above the button
  },
  subtitle: {
    color: "#fff",
    fontSize: 20,
    fontFamily: "palatino",
    fontWeight: "400",
    textAlign: "center",
    lineHeight: 24,
  },
  button: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    paddingVertical: 30,
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    borderWidth: 1,
    borderColor: "#fff",
  },
  buttonText: {
    color: "#000",
    fontSize: 20,
    lineHeight: 28,
    fontFamily: "palatino",
    fontWeight: "400",
    letterSpacing: 0.5,
  },
  arrow: {
    fontSize: 20,
    marginLeft: 8,
  },
});
