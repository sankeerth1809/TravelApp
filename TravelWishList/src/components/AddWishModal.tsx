import React, { useState, useEffect } from 'react';
import { TouchableOpacity, StyleSheet, View } from 'react-native';
import { TextInput, Button, Portal, Dialog, Divider } from 'react-native-paper';
import { DatePickerModal } from 'react-native-paper-dates';
import { Wish } from '../../types';

type Props = {
  visible: boolean;
  onClose: () => void;
  onSave: (wish: Wish) => void;
  editingWish?: Wish | null;
};

const AddWishModal = ({ visible, onClose, onSave, editingWish }: Props) => {
  const [destination, setDestination] = useState('');
  const [budget, setBudget] = useState('');
  const [notes, setNotes] = useState('');
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [datePickerVisible, setDatePickerVisible] = useState(false);

  useEffect(() => {
    if (editingWish) {
      setDestination(editingWish.destination);
      setDate(editingWish.date ? new Date(editingWish.date) : undefined);
      setBudget(editingWish.budget?.toString() ?? '');
      setNotes(editingWish.notes ?? '');
    } else {
      setDestination('');
      setDate(undefined);
      setBudget('');
      setNotes('');
    }
  }, [editingWish, visible]);

  const handleSave = () => {
    if (!destination.trim()) return;

    const formattedDate = date?.toISOString().split('T')[0];

    const newWish: Wish = {
      id: editingWish ? editingWish.id : Date.now().toString(),
      destination: destination.trim(),
      date: formattedDate,
      budget: budget ? parseFloat(budget) : undefined,
      notes: notes.trim() || undefined,
    };

    onSave(newWish);
    onClose();
  };

  const displayDate = date ? date.toISOString().split('T')[0] : '';

  return (
    <Portal>
      <Dialog visible={visible} onDismiss={onClose} style={styles.dialog}>
        <Dialog.Title style={styles.title}>
          {editingWish ? 'Edit Wish' : 'Add New Wish'}
        </Dialog.Title>
        <Divider />

        <Dialog.Content style={styles.content}>
          <TextInput
            label="Destination"
            value={destination}
            onChangeText={setDestination}
            mode="outlined"
            style={styles.input}
          />

          <TouchableOpacity onPress={() => setDatePickerVisible(true)}>
            <TextInput
              label="Select Date"
              value={displayDate}
              mode="outlined"
              style={styles.input}
              editable={false}
              pointerEvents="none"
            />
          </TouchableOpacity>

          <DatePickerModal
            mode="single"
            locale="en"
            visible={datePickerVisible}
            onDismiss={() => setDatePickerVisible(false)}
            date={date || new Date()}
            onConfirm={(d) => {
              setDate(d.date);
              setDatePickerVisible(false);
            }}
          />

          <TextInput
            label="Budget"
            value={budget}
            onChangeText={setBudget}
            mode="outlined"
            keyboardType="numeric"
            style={styles.input}
          />

          <TextInput
            label="Notes (optional)"
            value={notes}
            onChangeText={setNotes}
            mode="outlined"
            multiline
            numberOfLines={3}
            style={styles.input}
          />
        </Dialog.Content>

        <Divider />
        <Dialog.Actions style={styles.actions}>
          <Button onPress={onClose} mode="outlined" style={styles.cancelBtn}>
            Cancel
          </Button>
          <Button onPress={handleSave} mode="contained" style={styles.addBtn}>
            {editingWish ? 'Update' : 'Add'}
          </Button>
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );
};

export default AddWishModal;

const styles = StyleSheet.create({
  dialog: {
    borderRadius: 12,
    backgroundColor: '#fff'
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
  },
  content: {
    paddingVertical: 8,
  },
  input: {
    marginBottom: 12,
    backgroundColor: 'white',
  },
  actions: {
    justifyContent: 'flex-end',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  cancelBtn: {
    marginRight: 8,
  },
  addBtn: {
    minWidth: 80,
  },
});
