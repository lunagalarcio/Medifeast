import { StyleSheet } from 'react-native';
import { colors } from '../../utils/colors';

export const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#fff',
    flex: 1,
    marginTop: 15,
  },
  barraBusqueda: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginBottom: 16,
    fontSize: 14,
    color: '#333',
  },
  botonesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  boton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: '#FFEFE6',
    borderRadius: 20,
  },
  botonActivo: {
    backgroundColor: '#FF5722',
  },
  botonTexto: {
    color: '#FF5722',
    fontWeight: 'bold',
  },
  botonTextoActivo: {
    color: '#fff',
  },
  card: {
    backgroundColor: '#FFEFE6',
    borderRadius: 16,
    padding: 12,
    marginBottom: 16,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: 140,
    borderRadius: 12,
    marginBottom: 8,
  },
  nombre: {
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 4,
  },
  descripcion: {
    fontSize: 14,
    color: '#555',
    marginBottom: 8,
  },
tituloContainer: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: 4,
},
  heartButton: {
    position: 'absolute',
    top: 10,
    right: 10,
  },

heartButtonActivo: {
  backgroundColor: colors.orange,
},

});
