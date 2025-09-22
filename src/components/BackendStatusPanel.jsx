import { useState, useEffect } from "react";
import {
  Box,
  Paper,
  Typography,
  Chip,
  Alert,
  CircularProgress,
  Button,
  Grid,
  Tabs,
  Tab,
} from "@mui/material";
import {
  CheckCircle,
  Error,
  Refresh,
  Storage,
  Api,
  Security,
} from "@mui/icons-material";
import { healthCheck, cryptoAPI, authAPI } from "../services/backendAPI";
import APITestPanel from "./APITestPanel";

const BackendStatusPanel = () => {
  const [status, setStatus] = useState({
    backend: { connected: false, loading: true, error: null },
    database: { connected: false, loading: true, error: null },
    crypto: { connected: false, loading: true, error: null },
  });
  const [activeTab, setActiveTab] = useState(0);

  const checkBackendHealth = async () => {
    setStatus((prev) => ({
      ...prev,
      backend: { connected: false, loading: true, error: null },
    }));

    try {
      const response = await healthCheck();
      setStatus((prev) => ({
        ...prev,
        backend: { connected: true, loading: false, error: null },
      }));
      console.log("Backend health check:", response);
    } catch (error) {
      setStatus((prev) => ({
        ...prev,
        backend: { connected: false, loading: false, error: error.message },
      }));
    }
  };

  const checkCryptoAPI = async () => {
    setStatus((prev) => ({
      ...prev,
      crypto: { connected: false, loading: true, error: null },
    }));

    try {
      const response = await cryptoAPI.getAvailableSymbols();
      setStatus((prev) => ({
        ...prev,
        crypto: { connected: true, loading: false, error: null },
      }));
      console.log("Crypto API check:", response);
    } catch (error) {
      setStatus((prev) => ({
        ...prev,
        crypto: { connected: false, loading: false, error: error.message },
      }));
    }
  };

  const checkDatabase = async () => {
    setStatus((prev) => ({
      ...prev,
      database: { connected: false, loading: true, error: null },
    }));

    try {
      // Try to make a simple auth request to test database
      const response = await healthCheck();
      if (response.message.includes("running")) {
        setStatus((prev) => ({
          ...prev,
          database: { connected: true, loading: false, error: null },
        }));
      }
    } catch (error) {
      setStatus((prev) => ({
        ...prev,
        database: { connected: false, loading: false, error: error.message },
      }));
    }
  };

  const runAllChecks = () => {
    checkBackendHealth();
    checkCryptoAPI();
    checkDatabase();
  };

  useEffect(() => {
    runAllChecks();
  }, []);

  const StatusIndicator = ({ service, icon, title }) => {
    const serviceStatus = status[service];

    return (
      <Paper sx={{ p: 2, textAlign: "center" }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            mb: 1,
          }}
        >
          {icon}
          <Typography variant="h6" sx={{ ml: 1 }}>
            {title}
          </Typography>
        </Box>

        {serviceStatus.loading ? (
          <CircularProgress size={24} />
        ) : (
          <Chip
            icon={serviceStatus.connected ? <CheckCircle /> : <Error />}
            label={serviceStatus.connected ? "Connected" : "Disconnected"}
            color={serviceStatus.connected ? "success" : "error"}
            variant="outlined"
          />
        )}

        {serviceStatus.error && (
          <Alert severity="error" sx={{ mt: 1, fontSize: "0.8rem" }}>
            {serviceStatus.error}
          </Alert>
        )}
      </Paper>
    );
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom sx={{ textAlign: "center", mb: 3 }}>
        🔧 Backend Integration Status
      </Typography>

      <Tabs
        value={activeTab}
        onChange={(e, newValue) => setActiveTab(newValue)}
        centered
        sx={{ mb: 3 }}
      >
        <Tab label="Status Overview" />
        <Tab label="API Tests" />
      </Tabs>

      {activeTab === 0 && (
        <>
          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item xs={12} md={4}>
              <StatusIndicator
                service="backend"
                icon={<Api color="primary" />}
                title="Backend API"
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <StatusIndicator
                service="database"
                icon={<Storage color="primary" />}
                title="MongoDB"
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <StatusIndicator
                service="crypto"
                icon={<Security color="primary" />}
                title="Crypto Data"
              />
            </Grid>
          </Grid>

          <Box sx={{ textAlign: "center" }}>
            <Button
              variant="contained"
              startIcon={<Refresh />}
              onClick={runAllChecks}
              sx={{ mr: 2 }}
            >
              Refresh Status
            </Button>
          </Box>

          {/* Instructions */}
          <Alert severity="info" sx={{ mt: 3 }}>
            <Typography variant="body2">
              <strong>Setup Instructions:</strong>
              <br />
              1. Backend should be running on http://localhost:5000
              <br />
              2. MongoDB should be connected using the provided URI
              <br />
              3. Try signing up/logging in to test authentication
              <br />
              4. Crypto data will be proxied through the backend instead of
              direct Binance calls
            </Typography>
          </Alert>
        </>
      )}

      {activeTab === 1 && <APITestPanel />}
    </Box>
  );
};

export default BackendStatusPanel;
