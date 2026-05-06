import { Text, Box, Container, Button, Group } from "@mantine/core";
import { useNavigate, useLocation } from "react-router-dom";
import { Home, Zap, Info, LogIn, LogOut } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import "./Navbar.css";

export function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();

  const isActive = (path: string) => location.pathname === path;

  const guestLinks = [
    { label: "Login", path: "/login", icon: <LogIn size={20} /> },
    { label: "About", path: "/about", icon: <Info size={20} /> },
  ];

  const userLinks = [
    { label: "Home", path: "/", icon: <Home size={20} /> },
    { label: "LED Control", path: "/control", icon: <Zap size={20} /> },
    { label: "About", path: "/about", icon: <Info size={20} /> },
  ];

  const links = user ? userLinks : guestLinks;

  return (
    <nav className="navbar">
      <Container size="lg" h="100%">
        <div className="navbar-inner">
          <Text className="navbar-logo" onClick={() => navigate("/")}>
            LEDLAPOI
          </Text>

          <Group gap="xs" className="nav-links">
            {links.map((item) => (
              <Button
                key={item.path}
                className={`nav-button ${isActive(item.path) ? "active" : ""}`}
                variant={isActive(item.path) ? "light" : "filled"}
                onClick={() => navigate(item.path)}
                leftSection={item.icon}
                radius="md"
              >
                <Box component="span" visibleFrom="sm">
                  {item.label}
                </Box>
              </Button>
            ))}

            {user && (
              <Button
                className="logout-button"
                variant="subtle"
                color="red"
                onClick={logout}
                leftSection={<LogOut size={20} />}
                radius="md"
              >
                <Box component="span" visibleFrom="sm">
                  Logout
                </Box>
              </Button>
            )}
          </Group>
        </div>
      </Container>
    </nav>
  );
}
