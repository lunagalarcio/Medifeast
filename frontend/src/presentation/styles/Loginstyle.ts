import { StyleSheet } from 'react-native';
import { colors } from '../../utils/colors';


export const styles = StyleSheet.create({
    container:{
        flex: 1,
        backgroundColor: colors.white,
        padding: 30,
    },
    backbuttonWrapper:{
        height:40,
        width: 40,
        backgroundColor: colors.orange,
        borderRadius: 20,
        justifyContent: "center",
        alignItems: "center",
        marginTop: 20,
    },
    textConatiner:{
        marginVertical: 25,
    },
    headingText:{
        fontSize: 36,
        fontWeight: "bold",
    },
    formContainer:{
        marginTop: 10,
    },
    inputContainer:{
        backgroundColor: colors.beish, 
        borderRadius: 100,             
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderWidth: 1,
        borderColor: colors.entrar,
        flexDirection: "row",
        alignItems: "center",
        marginVertical: 10,
    },
    textInput:{
        flex: 1,
        paddingHorizontal: 20,
        color: colors.black,
    },
    forgotPasswordText:{
        textAlign: "right",
        color: colors.entrar,
        fontStyle: 'italic',
        marginVertical: 5,
        fontWeight: "bold",
    },
    loginButtonWrapper:{
        backgroundColor: colors.orange,
        borderRadius: 100,
        marginTop: 40,
    },
    loginText:{
        color: colors.white,
        fontWeight: "bold",
        fontSize: 18,
        textAlign: "center",
        padding: 16,
    },
    footerContainer:{
        marginTop: 20,
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        gap: 5,
    },
    cuentaText:{
        color: "grey",
    },
    registrateText:{
        fontWeight: "bold",
        color: colors.black,
    },
})
