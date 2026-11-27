import React from 'react'
import { NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'

import { FinanceiroProvider } from './FinanceiroContext'
import Login from './screens/Login'
import Cadastro from './screens/Cadastro'
import Menu from './components/Componentes'
import Supabase from './Supabase'

const Stack = createNativeStackNavigator()

export default function App() {
    return (
        <FinanceiroProvider>
            <NavigationContainer>
                <Stack.Navigator screenOptions={{ headerShown: false }}>
                    <Stack.Screen name="Login" component={Login} />
                    <Stack.Screen name="Cadastro" component={Cadastro} />
                    <Stack.Screen name="Principal" component={Menu} />
                </Stack.Navigator>
            </NavigationContainer>
        </FinanceiroProvider>
    )
}