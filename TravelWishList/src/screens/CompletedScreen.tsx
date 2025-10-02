import React from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { Wish } from '../../types';
import { Card, Title, Paragraph, Button, Text, Surface } from 'react-native-paper';

type Props = {
  completed: Wish[];
  onDeleteCompleted?: (id: string) => void;
};

const CompletedScreen = ({ completed, onDeleteCompleted }: Props) => {
  const totalExpense = completed.reduce((sum, wish) => sum + (wish.budget || 0), 0);

  return (
    <View style={styles.container}>
      <FlatList
        data={completed}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <Text style={styles.empty}>No completed wishes yet 🎉</Text>
        }
        renderItem={({ item }) => (
          <Card style={styles.card}>
            <Card.Content>
              <Title>{item.destination}</Title>
              {item.date && <Paragraph>📅 {item.date}</Paragraph>}
              {item.budget !== undefined && <Paragraph>💰 ₹{item.budget}</Paragraph>}
              {item.notes && <Paragraph>📝 {item.notes}</Paragraph>}
            </Card.Content>
            {onDeleteCompleted && (
              <Card.Actions>
                <Button
                  mode="contained"
                  buttonColor="#ff4d4d"
                  textColor="#fff"
                  onPress={() => onDeleteCompleted(item.id)}
                  style={styles.deleteBtn}
                >
                  ↩ Remove
                </Button>
              </Card.Actions>
            )}
          </Card>
        )}
      />

      <Surface style={styles.totalBar} elevation={4}>
        <Text style={styles.totalText}>
          Total Spent: ₹{totalExpense.toFixed(2)}
        </Text>
      </Surface>
    </View>
  );
};

export default CompletedScreen;

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#f7f7f7' },
  card: { marginBottom: 14, borderRadius: 12, elevation: 2 },
  empty: { textAlign: 'center', marginTop: 20, fontSize: 16, color: '#777' },
  deleteBtn: { marginTop: 10 },
  totalBar: {
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
    marginTop: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  totalText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});
