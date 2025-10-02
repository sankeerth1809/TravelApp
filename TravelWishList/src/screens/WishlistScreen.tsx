import React, { useState } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import { Wish } from "../../types";
import AddWishModal from "../components/AddWishModal";
import { Card, Title, Paragraph, Button, FAB, Text } from "react-native-paper";

type Props = {
  userId: string;
  wishes: Wish[];
  onAddWish: (wish: Wish) => void;
  onComplete: (id: string) => void;
  onDelete: (id: string) => void;
};

const WishlistScreen = ({ userId, wishes, onAddWish, onComplete, onDelete}: Props) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [editingWish, setEditingWish] = useState<Wish | null>(null);

  const handleSaveWish = (wish: Wish) => {
    const wishWithUser = { ...wish, userId };
    if (editingWish) onDelete(editingWish.id);
    onAddWish(wishWithUser);
    setEditingWish(null);
    setModalVisible(false);
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={wishes}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <Text style={styles.empty}>No wishes yet. Add one! 🌍</Text>
        }
        renderItem={({ item }) => (
          <Card style={styles.card} elevation={3}>
            <Card.Content>
              <Title style={styles.title}>{item.destination}</Title>
              {item.date && <Paragraph style={styles.subText}>📅 {item.date}</Paragraph>}
              {item.budget !== undefined && <Paragraph style={styles.subText}>💰 ₹{item.budget}</Paragraph>}
              {item.notes && <Paragraph style={styles.subText}>📝 {item.notes}</Paragraph>}
            </Card.Content>
            <Card.Actions style={styles.actionsRow}>
              <Button
                mode="contained"
                onPress={() => onComplete(item.id)}
                style={[styles.btn, { backgroundColor: "#4caf50" }]}
              >
                ✅ Complete
              </Button>
              <Button
                mode="outlined"
                onPress={() => {
                  setEditingWish(item);
                  setModalVisible(true);
                }}
                style={styles.btn}
              >
                ✏️ Edit
              </Button>
              <Button
                mode="outlined"
                onPress={() => onDelete(item.id)}
                style={[styles.btn, { borderColor: "#f44336" }]}
              >
                🗑️ Delete
              </Button>
            </Card.Actions>
          </Card>
        )}
      />

      <FAB
        style={styles.fab}
        icon="plus"
        onPress={() => {
          setEditingWish(null);
          setModalVisible(true);
        }}
        label="Add Wish"
      />

      <AddWishModal
        visible={modalVisible}
        editingWish={editingWish}
        onClose={() => {
          setModalVisible(false);
          setEditingWish(null);
        }}
        onSave={handleSaveWish}
      />
    </View>
  );
};

export default WishlistScreen;

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#f2f2f2" },
  logoutBtn: { marginBottom: 16 },
  empty: { textAlign: "center", marginTop: 40, fontSize: 16, color: "#999" },
  card: { marginBottom: 14, borderRadius: 12, backgroundColor: "#fff" },
  title: { fontSize: 18, fontWeight: "bold", color: "#333" },
  subText: { fontSize: 14, color: "#555", marginTop: 2 },
  actionsRow: { justifyContent: "flex-end", paddingHorizontal: 8, paddingBottom: 8 },
  btn: { marginHorizontal: 4, flex: undefined },
  fab: { position: "absolute", bottom: 24, right: 24, backgroundColor: "#007bff", elevation: 4 },
});
