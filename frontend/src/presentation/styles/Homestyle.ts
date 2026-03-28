import { StyleSheet } from 'react-native';
import { colors } from '../../utils/colors';


export const styles = StyleSheet.create({

    container:{
     flex: 1,
     backgroundColor: colors.beish,
     alignItems: "center",
    },
    logo:{
        height: 100,
        width: 250,
        marginVertical: 50,
    },
    bannerImage:{
        height: 200,
        width: 350,
        marginVertical: 0,
        resizeMode: "contain",
    },
    title: {
        fontSize: 33,
        paddingHorizontal: 10,
        textAlign: "center",
        color: colors.black,
        marginTop: 50,
        fontWeight: "bold",
    },
    subTitle: {
        fontSize: 20,
        paddingHorizontal: 20,
        textAlign: "center",
        color: colors.black,
        marginTop: 20,
    },
    buttonContainer: {
        flexDirection: "row",
        borderWidth: 1,
        borderColor:colors.beish,
        width: "80%",
        height: 62,
        borderRadius: 100,
        marginTop: 60,
        backgroundColor: colors.suave,
    },
    loginButtonWrapper: {
        justifyContent: "center",
        alignItems: "center",
        width: "50%",
        borderRadius: 100,
    },
    loginButtonText:{
        color:colors.white,
        fontSize: 18,
        fontWeight: "bold",
    },
    singupButtonText:{
        fontSize: 18,
        fontWeight: "bold",
        color:colors.orange,
    },
});