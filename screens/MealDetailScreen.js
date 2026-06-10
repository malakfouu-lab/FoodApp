import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
  Pressable,
  Linking,
} from 'react-native';

// Ecran pour afficher les details d'une recette
export default function MealDetailScreen({ route, navigation }) {
  const { mealId } = route.params;
  const [meal, setMeal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Recuperer les details du plat avec l'API
  useEffect(() => {
    fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${mealId}`)
      .then(res => res.json())
      .then(data => {
        setMeal(data.meals[0]);
        setLoading(false);
      })
      .catch(() => {
        setError('Erreur de chargement');
        setLoading(false);
      });
  }, [mealId]);

  // Fonction pour extraire les ingrédients
  function getIngredients(meal) {
    const list = [];
    for (let i = 1; i <= 20; i++) {
      const ingredient = meal[`strIngredient${i}`];
      const measure = meal[`strMeasure${i}`];
      if (ingredient && ingredient.trim()) {
        list.push({ ingredient, measure });
      }
    }
    return list;
  }

  // Fonction pour separer les etapes du texte
  function getInstructions(text) {
    return text
      .split(/\r\n|\n/)
      .map(s => s.trim())
      .filter(s => s.length > 0);
  }

  // Ecran de chargement
  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#e53935" />
      </View>
    );
  }

  // Ecran d'erreur
  if (error || !meal) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error || 'Introuvable'}</Text>
        <Pressable onPress={() => navigation.goBack()}>
          <Text style={styles.retry}>Retour</Text>
        </Pressable>
      </View>
    );
  }

  const ingredients = getIngredients(meal);
  const instructions = getInstructions(meal.strInstructions);
  const videoId = meal.strYoutube?.split('v=')[1];
  
  const youtubeThumb = videoId
    ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`
    : null;

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>

      {/* Bouton pour retourner en arriere */}
      <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
        <Text style={styles.backText}>‹ Go back</Text>
      </Pressable>

      {/* Affichage de la video YouTube */}
      {youtubeThumb ? (
        <Pressable onPress={() => Linking.openURL(meal.strYoutube)}>
          <View style={styles.youtubeContainer}>
            <Image source={{ uri: youtubeThumb }} style={styles.youtubeThumb} />
            

            {/* Interface au dessus de la video */}
            <View style={styles.youtubeOverlay}>
              <View style={styles.overlayTop}>
                <Text style={styles.videoTitle} numberOfLines={1}>
                  How to Make {meal.strMeal}
                </Text>
                <Text style={styles.shareIcon}>➔</Text>
              </View>

              <View style={styles.ytPlayButton}>
                <Text style={styles.ytPlayIcon}>▶</Text>
              </View>

              <View style={styles.watchOnContainer}>
                <Text style={styles.watchOnText}>Watch on </Text>
                <Text style={styles.watchOnTextBold}>YouTube</Text>
              </View>
            </View>
          </View>
        </Pressable>
      ) : (
        <Image source={{ uri: meal.strMealThumb }} style={styles.youtubeThumbFallback} />
      )}

      {/* Titre plat */}
      <Text style={styles.mealTitle}>{meal.strMeal}</Text>

      {/* Ingrédients */}
      <Text style={styles.sectionTitle}>Ingredients</Text>
      {ingredients.map((item, index) => (
        <View key={index} style={styles.ingredientRow}>
          <Text style={styles.ingredientName}>{item.ingredient}</Text>
          <Text style={styles.ingredientMeasure}>{item.measure}</Text>
        </View>
      ))}

      {/* Instructions */}
      <Text style={styles.sectionTitle}>Instructions</Text>
      {instructions.map((step, index) => (
        <View key={index} style={styles.instructionRow}>
          <View style={styles.stepNumber}>
            <Text style={styles.stepNumberText}>{index + 1}</Text>
          </View>
          <Text style={styles.stepText}>{step}</Text>
        </View>
      ))}

      <View style={{ height: 50 }} />
    </ScrollView>
  );
}

// Styles de l'ecran 
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' }, // Fond blanc impeccable
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  backBtn: {
    paddingHorizontal: 16,
    paddingTop: 60, // Laisse de l'espace pour la barre d'état iOS/Android
    paddingBottom: 16,
    alignSelf: 'flex-start',
  },
  backText: { fontSize: 16, color: '#333', fontWeight: '600' },
  
  // Container vidéo 
  youtubeContainer: {
    marginHorizontal: 16,
    borderRadius: 12,
    overflow: 'hidden',
    height: 200,
    backgroundColor: '#000',
    position: 'relative',
  },
  youtubeThumb: {
    width: '100%',
    height: '100%',
    opacity: 0.85, 
  },
  youtubeThumbFallback: {
    width: 'auto',
    height: 200,
    marginHorizontal: 16,
    borderRadius: 12,
  },


  youtubeOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'space-between',
    padding: 12,
  },
  overlayTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  videoTitle: {
    color: '#fff',
    fontSize: 15,
    fontWeight: 'bold',
    flex: 1,
    marginRight: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.8,
    shadowRadius: 2,
  },
  shareIcon: {
    color: '#fff',
    fontSize: 18,
  },


  ytPlayButton: {
    width: 60,
    height: 40,
    backgroundColor: '#f00',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
  },
  ytPlayIcon: {
    color: '#fff',
    fontSize: 18,
    marginLeft: 2,
  },


  watchOnContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  watchOnText: {
    color: '#fff',
    fontSize: 12,
  },
  watchOnTextBold: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },

  mealTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
    marginHorizontal: 16,
    marginTop: 20,
    marginBottom: 8,
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#111',
    marginHorizontal: 16,
    marginTop: 24,
    marginBottom: 12,
  },
  ingredientRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
  },
  ingredientName: { fontSize: 15, color: '#333', fontWeight: '500' },
  ingredientMeasure: { fontSize: 15, color: '#777' },
  
  instructionRow: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginBottom: 16,
    alignItems: 'flex-start',
  },
  stepNumber: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#111',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    marginTop: 2,
    flexShrink: 0,
  },
  stepNumberText: { color: '#fff', fontSize: 13, fontWeight: 'bold' },
  stepText: { flex: 1, fontSize: 15, color: '#333', lineHeight: 24, textAlign: 'justify' },
  errorText: { color: '#e53935', fontSize: 15 },
  retry: { color: '#1565c0', marginTop: 10, fontSize: 14, textDecorationLine: 'underline' },
});