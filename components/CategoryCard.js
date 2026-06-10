import { Pressable, Image, Text, StyleSheet } from 'react-native';

// Composant pour afficher une categorie
export default function CategoryCard({ name, thumb, selected, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.card, selected && styles.selected]}
    >
      <Image source={{ uri: thumb }} style={styles.image} />
      <Text
        style={[styles.name, selected && styles.nameSelected]}
        numberOfLines={2}
      >
        {name}
      </Text>
    </Pressable>
  );
}

// Style de la categorie
const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    marginRight: 10,
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: 14,
    backgroundColor: '#f0f0f0',
    width: 80,
    minHeight: 95,
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selected: {
    backgroundColor: '#e53935',
    borderColor: '#e53935',
  },
  image: {
    width: 55,
    height: 55,
    borderRadius: 28,
  },
  name: {
    marginTop: 6,
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
    color: '#333',
    lineHeight: 14,
  },
  nameSelected: {
    color: '#fff',
  },
});