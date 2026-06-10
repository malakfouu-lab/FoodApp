import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
  TextInput,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import CategoryCard from '../components/CategoryCard';
import MealCard from '../components/MealCard';

// Ecran principal avec categories et recherche
export default function HomeScreen({ navigation }) {
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('Beef');
  const [meals, setMeals] = useState([]);
  const [loadingCats, setLoadingCats] = useState(true);
  const [loadingMeals, setLoadingMeals] = useState(false);
  const [error, setError] = useState('');


  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  // Charger les catégories au démarrage
  useEffect(() => {
    fetch('https://www.themealdb.com/api/json/v1/1/categories.php')
      .then(res => res.json())
      .then(data => {
        setCategories(data.categories || []);
        setLoadingCats(false);
      })
      .catch(() => {
        setError('Erreur de chargement des catégories');
        setLoadingCats(false);
      });
  }, []);

  // Charger les plats par catégorie
  useEffect(() => {
    if (isSearching) return; 

    setLoadingMeals(true);
    setError('');
    fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?c=${selectedCategory}`)
      .then(res => res.json())
      .then(data => {
        setMeals(data.meals || []);
        setLoadingMeals(false);
      })
      .catch(() => {
        setError('Erreur de chargement des plats');
        setLoadingMeals(false);
      });
  }, [selectedCategory, isSearching]);

  // Fonction de recherche un plat 
  const searchMeals = () => {
    if (!query.trim()) {
      // Si le champ est vide, on repasse sur la catégorie actuelle
      setIsSearching(false);
      return;
    }
    setLoadingMeals(true);
    setError('');
    setIsSearching(true);

    fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${query}`)
      .then(res => res.json())
      .then(data => {
        setMeals(data.meals || []);
        setLoadingMeals(false);
      })
      .catch(() => {
        setError('Erreur réseau lors de la recherche');
        setLoadingMeals(false);
      });
  };


  // Clic sur une categorie
  const handleCategoryPress = (catName) => {
    setQuery('');
    setIsSearching(false);
    setSelectedCategory(catName);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Barre de recherche */}
      <View style={styles.searchBar}>
        <TextInput
          style={styles.input}
          placeholder="Rechercher un plat..."
          placeholderTextColor="#999"
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={searchMeals}
          returnKeyType="search"
        />
        <Pressable style={styles.searchBtn} onPress={searchMeals}>
          <Text style={styles.searchBtnText}>🔍</Text>
        </Pressable>
      </View>

      {/* Section Catégories */}
      <Text style={styles.title}>Categories</Text>
      {loadingCats ? (
        <ActivityIndicator size="small" color="#e53935" style={{ marginVertical: 16 }} />
      ) : (
        <View style={styles.categoryWrapper}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryList}
          >
            {categories.map(cat => (
              <CategoryCard
                key={cat.idCategory}
                name={cat.strCategory}
                thumb={cat.strCategoryThumb}
                selected={!isSearching && cat.strCategory === selectedCategory}
                onPress={() => handleCategoryPress(cat.strCategory)}
              />
            ))}
          </ScrollView>
        </View>
      )}

      {/* Titrede la liste */}
      <Text style={styles.sectionTitle}>
        {isSearching ? `Résultats pour "${query}"` : `Plats de la catégorie: ${selectedCategory}`}
      </Text>

      {/* Liste des plats */}
      {error ? (
        <View style={styles.centered}>
          <Text style={styles.errorText}>{error}</Text>
          <Text style={styles.retry} onPress={isSearching ? searchMeals : () => handleCategoryPress(selectedCategory)}>
            Réessayer
          </Text>
        </View>
      ) : loadingMeals ? (
        <ActivityIndicator size="large" color="#e53935" style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={meals}
          numColumns={2}
          keyExtractor={item => item.idMeal}
          renderItem={({ item }) => (
            <MealCard
              meal={item}
              onPress={() => navigation.navigate('MealDetail', { mealId: item.idMeal })}
            />
          )}
          ListEmptyComponent={
            <Text style={styles.emptyText}>Aucun plat trouvé</Text>
          }
          contentContainerStyle={{ paddingHorizontal: 8, paddingBottom: 20 }}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

// Styles de l'ecran
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fafafa' },
  searchBar: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 12,
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#fff',
  },
  input: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    color: '#333',
  },
  searchBtn: {
    paddingHorizontal: 16,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#e53935',
  },
  searchBtnText: { fontSize: 18 },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#111',
    marginLeft: 16,
    marginBottom: 4,
  },
  categoryWrapper: {
    marginVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingBottom: 12,
  },
  categoryList: {
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#222',
    marginLeft: 16,
    marginTop: 8,
    marginBottom: 8,
  },
  centered: { alignItems: 'center', marginTop: 40 },
  errorText: { color: '#e53935', fontSize: 15 },
  retry: {
    color: '#1565c0',
    marginTop: 10,
    fontSize: 14,
    textDecorationLine: 'underline',
  },
  emptyText: { textAlign: 'center', color: '#999', marginTop: 40, fontSize: 15 },
});