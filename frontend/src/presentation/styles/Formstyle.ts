import { StyleSheet } from 'react-native';
import { colors } from '../../utils/colors';

export const styles = StyleSheet.create({
  backbuttonWrapper: {
    height: 40,
    width: 40,
    backgroundColor: colors.orange,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
  },
  container: {
    flex: 1,
    backgroundColor: colors.white,
    padding: 30,
  },
  bannerImage: {
    height: 180,
    width: 310,
    marginVertical: 0,
    resizeMode: "contain",
  },
  title: {
    fontSize: 33,
    textAlign: "center",
    color: colors.black,
    marginTop: 2,
    fontWeight: "bold",
  },
  subTitle: {
    fontSize: 16,
    textAlign: "center",
    color: colors.black,
    marginTop: 8,
    fontStyle: 'italic',
    marginVertical: 5,
  },
  buttonContainer: {
    marginTop: 20,
    flexDirection: "column",
    height: 55,
  },
  loginButtonWrapper: {
    justifyContent: "flex-start",
    alignItems: "flex-start",
    width: "100%",
    borderRadius: 15,
  },
  loginButtonText: {
    color: colors.black,
    fontSize: 18,
    fontWeight: "bold",
  },
  singupButtonText: {
    fontSize: 18,
    fontWeight: "600",
    fontStyle: 'italic',
    color: colors.orange,
  },
  continueBotton: {
    backgroundColor: colors.orange,
    borderRadius: 100,
    marginTop: 50,
  },
  continueText: {
    color: colors.white,
    fontWeight: "bold",
    fontSize: 18,
    textAlign: "center",
    padding: 16,
  },
  dropdown: {
    height: 50,
    borderColor: 'gray',
    borderWidth: 0.5,
    borderRadius: 8,
    paddingHorizontal: 8,
    width: "100%",
    backgroundColor: colors.beish,
  },
  icon: {
    marginRight: 5,
  },
  label: {
    position: 'absolute',
    backgroundColor: colors.beish,
    left: 22,
    top: 8,
    zIndex: 999,
    paddingHorizontal: 8,
    fontSize: 14,
  },
  placeholderStyle: {
    fontSize: 16,
  },
  selectedTextStyle: {
    fontSize: 16,
  },
  iconStyle: {
    width: 20,
    height: 20,
  },
  inputSearchStyle: {
    height: 40,
    fontSize: 16,
    backgroundColor: colors.beish,
  },
  textInput: {
    height: 50,
    borderColor: 'gray',
    borderWidth: 0.5,
    borderRadius: 8,
    paddingHorizontal: 8,
    width: "100%",
  },
});
