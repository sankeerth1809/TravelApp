import React, { useEffect, useState } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Provider as PaperProvider, Text } from "react-native-paper";

import { Wish, User } from "./types";
import WishlistScreen from "./src/screens/WishlistScreen";
import CompletedScreen from "./src/screens/CompletedScreen";
import ProfileScreen from "./src/screens/ProfileScreen";
import LoginScreen from "./src/screens/LoginScreen";

import {
  getWishes,
  addWish as apiAddWish,
  completeWish as apiCompleteWish,
  deleteWish as apiDeleteWish,
  getCompletedWishes,
  deleteCompletedWish as apiDeleteCompletedWish,
  setAuthToken,
} from "./src/services/api";
import RegisterScreen from "./src/screens/RegisterScreen";

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

export default function App() {
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [completedWishes, setCompletedWishes] = useState<Wish[]>([]);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadToken = async () => {
      const savedToken = await AsyncStorage.getItem("authToken");
      const savedUser = await AsyncStorage.getItem("authUser");
      if (savedToken && savedUser) {
        setToken(savedToken);
        setUser(JSON.parse(savedUser));
        setAuthToken(savedToken);
      }
      setLoading(false);
    };
    loadToken();
  }, []);

  const loadData = async () => {
    if (!token) return;
    try {
      const [wishesRes, completedRes] = await Promise.all([
        getWishes(),
        getCompletedWishes(),
      ]);
      setWishes(wishesRes);
      setCompletedWishes(completedRes);
    } catch (err) {
      console.log("Failed to load data:", err);
    }
  };

  useEffect(() => {
    if (token) loadData();
  }, [token]);

  const handleLoginSuccess = async (newToken: string, userData: User) => {
    setToken(newToken);
    setUser(userData);
    setAuthToken(newToken);
    await AsyncStorage.setItem("authToken", newToken);
    await AsyncStorage.setItem("authUser", JSON.stringify(userData));
  };

  const handleLogout = async () => {
    setToken(null);
    setUser(null);
    setAuthToken("");
    await AsyncStorage.removeItem("authToken");
    await AsyncStorage.removeItem("authUser");
  };

  const addWish = async (wish: Wish) => {
    try {
      const newWish = await apiAddWish(wish);
      setWishes((prev) => [...prev, newWish]);
    } catch (err) {
      console.log(err);
    }
  };

  const completeWish = async (id: string) => {
    try {
      await apiCompleteWish(id);
      const wish = wishes.find((w) => w.id === id);
      if (wish) {
        setCompletedWishes((prev) => [...prev, wish]);
        setWishes((prev) => prev.filter((w) => w.id !== id));
      }
    } catch (err) {
      console.log(err);
    }
  };

  const deleteWish = async (id: string) => {
    try {
      await apiDeleteWish(id);
      setWishes((prev) => prev.filter((w) => w.id !== id));
    } catch (err) {
      console.log(err);
    }
  };

  const deleteCompletedWish = async (id: string) => {
    try {
      await apiDeleteCompletedWish(id);
      const wish = completedWishes.find((w) => w.id === id);
      if(wish){
        setWishes((prev)=> [...prev, wish])
      }
      setCompletedWishes((prev) => prev.filter((w) => w.id !== id));
      
    } catch (err) {
      console.log(err);
    }
  };

  if (loading) return null;

  return (
    <PaperProvider>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {!token ? (
            <>
            <Stack.Screen name="Login">
              {(props) => (
                <LoginScreen
                  {...props}
                  onLoginSuccess={(t, u) => handleLoginSuccess(t, u)}
                />
              )}
            </Stack.Screen>
            <Stack.Screen name="RegisterScreen">
          {(props) => (
            <RegisterScreen
      {...props}
      onRegisterSuccess={async (t: string, u: User) => {
        await handleLoginSuccess(t, u);
      }}
    />
          )}
        </Stack.Screen></>
          ) : (
            <Stack.Screen name="Main">
              {() => (
                <Tab.Navigator
                  screenOptions={({ route }) => ({
                    tabBarIcon: ({ focused, color }) => (
                      <Text style={{ fontSize: 18, color }}>
                        {route.name === "Wishlist"
                          ? focused
                            ? "📝"
                            : "📋"
                          : route.name === "Completed"
                          ? focused
                            ? "✅"
                            : "✔️"
                          : "👤"}
                      </Text>
                    ),
                    tabBarActiveTintColor: "#007bff",
                    tabBarInactiveTintColor: "gray",
                  })}
                >
                  <Tab.Screen name="Wishlist">
                    {() => (
                      <WishlistScreen
                        userId={user?.id || ""}
                        wishes={wishes}
                        onAddWish={addWish}
                        onComplete={completeWish}
                        onDelete={deleteWish}
                      />
                    )}
                  </Tab.Screen>

                  <Tab.Screen name="Completed">
                    {() => (
                      <CompletedScreen
                        completed={completedWishes}
                        onDeleteCompleted={deleteCompletedWish}
                      />
                    )}
                  </Tab.Screen>

                  <Tab.Screen name="Profile">
                    {() => (
                      <ProfileScreen
                        user={user!}
                        onLogout={handleLogout}
                      />
                    )}
                  </Tab.Screen>
                </Tab.Navigator>
              )}
            </Stack.Screen>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </PaperProvider>
  );
}
