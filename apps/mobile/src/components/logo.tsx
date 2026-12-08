import { Image, StyleSheet } from 'react-native';
import { useTheme } from '@/theme/theme';

// Logo empilé de la charte (accueil mobile). Sur fond sombre, la version « blanc » garde la sphère droite lisible.
const sources = {
  clair: require('../../assets/logo-clair.png'),
  sombre: require('../../assets/logo-sombre.png'),
};

export function Logo() {
  const { name } = useTheme();
  return (
    <Image
      source={sources[name]}
      accessible
      accessibilityRole="image"
      accessibilityLabel="Isthme, école d’ingénieurs"
      style={styles.logo}
    />
  );
}

// Dimensions du SVG (155 × 106) portées à 160 dp de large, au-dessus du minimum de 140.
const styles = StyleSheet.create({
  logo: { width: 160, height: (160 * 106) / 155, alignSelf: 'center' },
});
