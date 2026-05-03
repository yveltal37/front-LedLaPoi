import { GoogleAuthProvider, signInWithPopup, signOut, signInWithRedirect } from "firebase/auth";
import { auth } from "../../config/firebase-config";
import { useAuth } from "../../context/AuthContext";
import { Button, Paper, Title, Text, Avatar, Stack } from '@mantine/core';
import { LogIn, LogOut } from 'lucide-react';
import styles from "./Login.module.css";

export const Login = () => {
  const { user } = useAuth();

  const loginWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Login failed", error);
    }
  };

  return (
    <Paper radius="lg" p="xl" withBorder className={styles.loginCard}>
      <Stack align="center" gap="md">
        <Title className={styles.gradientTitle}>LedLaPoi</Title>
        
        {user ? (
          <>
            <Avatar src={user.photoURL} size="xl"/>
            <Text size="lg" fw={500}>Welcome, {user.displayName}!</Text>
            <Button 
              variant="light" 
              color="red" 
              fullWidth 
              leftSection={<LogOut size={16} />}
              onClick={() => signOut(auth)}
            >
              Logout
            </Button>
          </>
        ) : (
          <>
            <Text size="sm" c="dimmed">Connect to control your poi</Text>
            <Button 
              variant="default" 
              fullWidth 
              leftSection={<LogIn size={16} />}
              onClick={loginWithGoogle}
              className={styles.googleButton}
            >
              Login with Google
            </Button>
          </>
        )}
      </Stack>
    </Paper>
  );
};