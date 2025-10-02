import React, { useState } from "react";
import { View, StyleSheet, Alert } from "react-native";
import { TextInput, Button, Title } from "react-native-paper";
import { register } from "../services/api";

type RegisterScreenProps = {
  onRegisterSuccess: (token: string, user: { id: string; name: string; email: string }) => Promise<void>;
  navigation: any;
};

const RegisterScreen = ({ onRegisterSuccess, navigation }: RegisterScreenProps) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!name || !email || !password) {
      Alert.alert("Missing Fields", "Please fill out all fields.");
      return;
    }
    try {
      setLoading(true);
      const res = await register(name, email, password);

      if (res?.token && res?.user) {
        await onRegisterSuccess(res.token, res.user); // ✅ pass token + user
      } else {
        Alert.alert("Registration failed", "Invalid response from server.");
      }
    } catch (err: any) {
      Alert.alert(
        "Registration Failed",
        err.response?.data?.message || "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Title style={styles.title}>Create Account</Title>
      <TextInput
        label="Name"
        value={name}
        onChangeText={setName}
        style={styles.input}
      />
      <TextInput
        label="Email"
        value={email}
        onChangeText={setEmail}
        style={styles.input}
        keyboardType="email-address"
      />
      <TextInput
        label="Password"
        value={password}
        onChangeText={setPassword}
        style={styles.input}
        secureTextEntry
      />
      <Button
        mode="contained"
        onPress={handleRegister}
        loading={loading}
        style={styles.btn}
      >
        Register
      </Button>

      <Button onPress={() => navigation.navigate("Login")} style={styles.link}>
        Already have an account? Login
      </Button>
    </View>
  );
};

export default RegisterScreen;

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 20 },
  title: { textAlign: "center", marginBottom: 20, fontSize: 24 },
  input: { marginBottom: 12, backgroundColor: "white" },
  btn: { marginTop: 10 },
  link: { marginTop: 10 },
});
