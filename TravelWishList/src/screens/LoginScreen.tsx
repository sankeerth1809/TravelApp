import React, { useState } from "react";
import { View } from "react-native";
import { TextInput, Button, Text } from "react-native-paper";
import { loginUser } from "../services/api";
import { useNavigation } from "@react-navigation/native";
import { User } from "../../types";


type LoginScreenProps = {
 onLoginSuccess: (token: string, user: User) => Promise<void> | void;
 
};


export default function LoginScreen({ onLoginSuccess } : LoginScreenProps) {
const navigation = useNavigation<any>()
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    try {
      const res = await loginUser(email, password);
      onLoginSuccess(res.token, res.user);
    } catch (err) {
      console.log("Login failed:", err);
    }
  };

  return (
    <View style={{ flex: 1, justifyContent: "center", padding: 16, gap: 12 }}>
      <Text variant="titleLarge" style={{ textAlign: "center", marginBottom: 16 }}>
        Login
      </Text>

      <TextInput
        label="Email"
        mode="outlined"
        value={email}
        onChangeText={setEmail}
      />

      <TextInput
        label="Password"
        mode="outlined"
        value={password}
        secureTextEntry
        onChangeText={setPassword}
      />

      <Button 
        mode="contained" 
        onPress={() => handleLogin()}
        style={{ marginTop: 12 }}
      >Login
      </Button>
      <Button onPress={() => navigation.navigate("RegisterScreen")} style={{ marginTop: 10 }}>
        Don't have an account? Register
      </Button>
    </View>
  );
}
