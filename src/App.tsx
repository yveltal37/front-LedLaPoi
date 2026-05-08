import { MantineProvider, Center, Box } from "@mantine/core";
import { Login } from "./pages/Login/Login";
import "@mantine/core/styles.css";
import { LedControl } from "./pages/LedControl/LedControl";
//import { ShowsList } from './components/LedControl/ShowList';
import { Home } from "./pages/Home/Home";
import { About } from "./pages/About/About";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import { Navbar } from "./components/NavBar/NavBar";

function App() {
  const { user } = useAuth();
  return (
    <MantineProvider defaultColorScheme="dark">
      <Box style={{ backgroundColor: "#101113", minHeight: "100vh" }}>
        <Navbar /> {/* מופיע תמיד למעלה */}
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={user ? <Home /> : <Login />} />
          <Route path="/about" element={<About />} />
          <Route path="/control" element={user ? <LedControl /> : <Login />} />
          <Route path="*" element={user ? <Navigate to="/" /> : <Navigate to="/login" /> } />
        </Routes>
      </Box>
    </MantineProvider>
  );
}

export default App;
