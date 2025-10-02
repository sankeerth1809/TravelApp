import React from "react";
import { View, StyleSheet } from "react-native";
import { Card, Text, Button } from "react-native-paper";

type ProfileScreenProps = {
  user: {
    name: string;
    email: string;
  };
  onLogout: () => void;
};

export default function ProfileScreen({ user, onLogout }: ProfileScreenProps) {
  return (
    <View style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <Text variant="headlineSmall" style={styles.name}>
            {user.name}
          </Text>
          <Text variant="bodyMedium" style={styles.email}>
            {user.email}
          </Text>
        </Card.Content>
      </Card>

      <Button
        mode="contained"
        style={styles.logoutBtn}
        onPress={onLogout}
      >
        Logout
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#f2f2f2",
    justifyContent: "center",
  },
  card: {
    marginBottom: 24,
    padding: 16,
    borderRadius: 12,
  },
  name: {
    fontWeight: "bold",
    marginBottom: 8,
  },
  email: {
    color: "#555",
  },
  logoutBtn: {
    backgroundColor: "#f44336",
    borderRadius: 10,
  },
});
