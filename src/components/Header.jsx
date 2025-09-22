import { useState } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Avatar,
  Menu,
  MenuItem,
  Chip,
  Divider,
  IconButton,
  Tooltip,
} from "@mui/material";
import {
  TrendingUp,
  AccountCircle,
  Logout,
  Settings,
  Dashboard,
  FiberManualRecord,
  Person,
} from "@mui/icons-material";
import { useAuth } from "../contexts/AuthContext";
import Login from "./Login";
import Signup from "./Signup";
import UserPage from "./UserPage";

const Header = () => {
  const { user, isAuthenticated, logout, backendConnected } = useAuth();
  const [showLogin, setShowLogin] = useState(false);
  const [showSignup, setShowSignup] = useState(false);
  const [showUserPage, setShowUserPage] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);

  const handleUserMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleUserMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    logout();
    handleUserMenuClose();
  };

  const handleLogin = (userData, token) => {
    setShowLogin(false);
    console.log("User logged in successfully:", userData);
  };

  const handleSignup = (userData, token) => {
    setShowSignup(false);
    console.log("User signed up successfully:", userData);
  };

  return (
    <>
      <AppBar
        position="static"
        sx={{
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
        }}
      >
        <Toolbar sx={{ justifyContent: "space-between" }}>
          {/* Logo and Title */}
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <TrendingUp sx={{ fontSize: 32, mr: 1 }} />
            <Typography variant="h5" component="h1" fontWeight="bold">
              CryptoMarket
            </Typography>
          </Box>

          {/* Center - Backend Status */}
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <Chip
              icon={<FiberManualRecord />}
              label={backendConnected ? "Connected" : "Disconnected"}
              color={backendConnected ? "success" : "error"}
              variant="outlined"
              size="small"
              sx={{
                color: "white",
                borderColor: backendConnected
                  ? "rgba(76, 175, 80, 0.5)"
                  : "rgba(244, 67, 54, 0.5)",
                "& .MuiChip-icon": {
                  color: backendConnected ? "#4caf50" : "#f44336",
                },
              }}
            />
          </Box>

          {/* Right Side - Authentication */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            {isAuthenticated ? (
              <>
                <Typography variant="body2" sx={{ opacity: 0.9 }}>
                  Welcome, {user?.firstName}!
                </Typography>
                <Tooltip title="Account settings">
                  <IconButton
                    onClick={handleUserMenuOpen}
                    sx={{
                      p: 0,
                      "&:hover": {
                        transform: "scale(1.1)",
                        transition: "transform 0.2s",
                      },
                    }}
                  >
                    <Avatar
                      sx={{
                        bgcolor: "rgba(255, 255, 255, 0.2)",
                        color: "white",
                        fontWeight: "bold",
                      }}
                    >
                      {user?.firstName?.charAt(0)}
                      {user?.lastName?.charAt(0)}
                    </Avatar>
                  </IconButton>
                </Tooltip>
                <Menu
                  anchorEl={anchorEl}
                  open={Boolean(anchorEl)}
                  onClose={handleUserMenuClose}
                  PaperProps={{
                    sx: {
                      mt: 1,
                      minWidth: 200,
                      boxShadow: "0 8px 32px rgba(0,0,0,0.12)",
                    },
                  }}
                >
                  <Box sx={{ px: 2, py: 1 }}>
                    <Typography variant="subtitle2" fontWeight="bold">
                      {user?.fullName}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {user?.email}
                    </Typography>
                  </Box>
                  <Divider />
                  <MenuItem
                    onClick={() => {
                      console.log("View Profile clicked");
                      handleUserMenuClose();
                      setShowUserPage(true);
                    }}
                  >
                    <Person sx={{ mr: 2 }} />
                    View Profile
                  </MenuItem>
                  <MenuItem onClick={handleUserMenuClose}>
                    <Dashboard sx={{ mr: 2 }} />
                    Dashboard
                  </MenuItem>
                  <MenuItem onClick={handleUserMenuClose}>
                    <Settings sx={{ mr: 2 }} />
                    Settings
                  </MenuItem>
                  <Divider />
                  <MenuItem onClick={handleLogout} sx={{ color: "error.main" }}>
                    <Logout sx={{ mr: 2 }} />
                    Logout
                  </MenuItem>
                </Menu>
              </>
            ) : (
              <>
                <Button
                  color="inherit"
                  onClick={() => setShowLogin(true)}
                  sx={{
                    fontWeight: "bold",
                    "&:hover": {
                      backgroundColor: "rgba(255, 255, 255, 0.1)",
                    },
                  }}
                >
                  Sign In
                </Button>
                <Button
                  variant="outlined"
                  color="inherit"
                  onClick={() => setShowSignup(true)}
                  sx={{
                    fontWeight: "bold",
                    borderColor: "rgba(255, 255, 255, 0.5)",
                    "&:hover": {
                      backgroundColor: "rgba(255, 255, 255, 0.1)",
                      borderColor: "white",
                    },
                  }}
                >
                  Sign Up
                </Button>
              </>
            )}
          </Box>
        </Toolbar>
      </AppBar>

      {/* Login Modal */}
      {showLogin && (
        <Login
          onLogin={handleLogin}
          onSwitchToSignup={() => {
            setShowLogin(false);
            setShowSignup(true);
          }}
          onClose={() => setShowLogin(false)}
        />
      )}

      {/* Signup Modal */}
      {showSignup && (
        <Signup
          onSignup={handleSignup}
          onSwitchToLogin={() => {
            setShowSignup(false);
            setShowLogin(true);
          }}
          onClose={() => setShowSignup(false)}
        />
      )}

      {/* User Page Modal */}
      {showUserPage && (
        <UserPage open={showUserPage} onClose={() => setShowUserPage(false)} />
      )}
    </>
  );
};

export default Header;
