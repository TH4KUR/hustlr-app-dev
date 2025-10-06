import { useNavigation } from "@react-navigation/native";
import React, { useEffect, useRef } from "react";
import { Animated, SafeAreaView, StyleSheet, Text, View } from "react-native";

function LoadingBalls() {
  const balls = [
    useRef(new Animated.Value(1)).current,
    useRef(new Animated.Value(1)).current,
    useRef(new Animated.Value(1)).current,
  ];

  useEffect(() => {
    const animations = balls.map((ball, i) =>
      Animated.sequence([
        Animated.delay(i * 300), // 2s / 3 = ~666ms per ball
        Animated.timing(ball, {
          toValue: 1.5,
          duration: 140,
          useNativeDriver: true,
        }),
        Animated.timing(ball, {
          toValue: 1,
          duration: 140,
          useNativeDriver: true,
        }),
      ])
    );

    Animated.sequence([Animated.parallel(animations)]).start();

    // Loop the animation
    const loop = Animated.loop(
      Animated.sequence([Animated.parallel(animations)])
    );
    loop.start();

    return () => loop.stop();
  }, [balls]);

  return (
    <View style={styles.ballsContainer}>
      {balls.map((ball, idx) => (
        <Animated.View
          key={idx}
          style={[styles.ball, { transform: [{ scale: ball }] }]}
        />
      ))}
    </View>
  );
}

export default function FreelancerLoadingScreen() {
  const navigation = useNavigation();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigation.navigate("MemberLogin" as never);
    }, 1200);
    return () => clearTimeout(timer);
  }, [navigation]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.centerContent}>
        <Text style={styles.title}>get ready to{"\n"}swipe to success</Text>
        <Text style={styles.subtitle}>start earning money</Text>
        <LoadingBalls />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
  },
  centerContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    color: "#fff",
    fontSize: 32,
    fontFamily: "palatino",
    fontWeight: "400",
    textAlign: "center",
    marginBottom: 32,
    lineHeight: 40,
  },
  subtitle: {
    color: "#fff",
    fontSize: 18,
    fontFamily: "palatino",
    fontWeight: "400",
    textAlign: "center",
    marginTop: 24,
    opacity: 0.8,
  },
  ballsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 99,
  },
  ball: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: "#fff",
    marginHorizontal: 8,
    opacity: 0.9,
  },
});
