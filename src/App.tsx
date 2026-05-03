import { MantineProvider, Center } from '@mantine/core';
import { Login } from "./components/Login/Login";
import '@mantine/core/styles.css';
import { LedControl } from './components/LedControl/LedControl';
//import { ShowsList } from './components/LedControl/ShowList';
function App() {
  return (
    <MantineProvider defaultColorScheme="dark">
        <Center style={{ width: '100vw', height: '100vh', backgroundColor: '#101113' }}>
          <Login />
        </Center>
        <LedControl />
    </MantineProvider>
  );
}

export default App;