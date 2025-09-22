import { useState } from "react";
import {
  Box,
  Button,
  Typography,
  Alert,
  Paper,
  TextField,
  Grid,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Chip,
  CircularProgress,
} from "@mui/material";
import { ExpandMore, PlayArrow, CheckCircle, Error } from "@mui/icons-material";
import { cryptoAPI, authAPI } from "../services/backendAPI";

const APITestPanel = () => {
  const [results, setResults] = useState({});
  const [loading, setLoading] = useState({});
  const [testSymbol, setTestSymbol] = useState("BTC");

  const runTest = async (testName, testFn) => {
    setLoading((prev) => ({ ...prev, [testName]: true }));
    try {
      const result = await testFn();
      setResults((prev) => ({
        ...prev,
        [testName]: {
          success: true,
          data: result,
          timestamp: new Date().toISOString(),
        },
      }));
    } catch (error) {
      setResults((prev) => ({
        ...prev,
        [testName]: {
          success: false,
          error: error.message,
          timestamp: new Date().toISOString(),
        },
      }));
    } finally {
      setLoading((prev) => ({ ...prev, [testName]: false }));
    }
  };

  const tests = [
    {
      name: "symbols",
      title: "Get Available Symbols",
      description: "Test fetching available cryptocurrency symbols",
      testFn: () => cryptoAPI.getAvailableSymbols(),
    },
    {
      name: "ticker",
      title: "Get Ticker Data",
      description: "Test fetching 24hr ticker data",
      testFn: () => cryptoAPI.getTicker24hr(),
    },
    {
      name: "marketData",
      title: "Get Market Data",
      description: `Test fetching market data for ${testSymbol}`,
      testFn: () => cryptoAPI.getMarketData(testSymbol, { limit: 10 }),
    },
    {
      name: "prices",
      title: "Get Current Prices",
      description: "Test fetching current prices for multiple symbols",
      testFn: () => cryptoAPI.getCurrentPrices(["BTC", "ETH", "BNB"]),
    },
    {
      name: "exchangeInfo",
      title: "Get Exchange Info",
      description: "Test fetching exchange information",
      testFn: () => cryptoAPI.getExchangeInfo(),
    },
  ];

  const TestResult = ({ testName, result }) => {
    if (!result) return null;

    return (
      <Box sx={{ mt: 2 }}>
        <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
          {result.success ? (
            <CheckCircle color="success" sx={{ mr: 1 }} />
          ) : (
            <Error color="error" sx={{ mr: 1 }} />
          )}
          <Typography
            variant="body2"
            color={result.success ? "success.main" : "error.main"}
          >
            {result.success ? "Success" : "Failed"}
          </Typography>
          <Chip
            label={new Date(result.timestamp).toLocaleTimeString()}
            size="small"
            sx={{ ml: "auto" }}
          />
        </Box>

        {result.success ? (
          <Paper
            sx={{ p: 1, bgcolor: "grey.50", maxHeight: 200, overflow: "auto" }}
          >
            <Typography
              variant="caption"
              component="pre"
              sx={{ fontSize: "0.7rem" }}
            >
              {JSON.stringify(result.data, null, 2)}
            </Typography>
          </Paper>
        ) : (
          <Alert severity="error" sx={{ fontSize: "0.8rem" }}>
            {result.error}
          </Alert>
        )}
      </Box>
    );
  };

  return (
    <Box sx={{ maxWidth: 800, mx: "auto", p: 2 }}>
      <Typography variant="h6" gutterBottom>
        🧪 API Integration Tests
      </Typography>

      <Alert severity="info" sx={{ mb: 3 }}>
        Test the backend API endpoints to ensure proper integration
      </Alert>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            label="Test Symbol"
            value={testSymbol}
            onChange={(e) => setTestSymbol(e.target.value.toUpperCase())}
            placeholder="BTC"
            size="small"
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <Button
            fullWidth
            variant="contained"
            onClick={() => {
              tests.forEach((test) => runTest(test.name, test.testFn));
            }}
            sx={{ height: "40px" }}
          >
            Run All Tests
          </Button>
        </Grid>
      </Grid>

      {tests.map((test) => (
        <Accordion key={test.name} sx={{ mb: 1 }}>
          <AccordionSummary expandIcon={<ExpandMore />}>
            <Box sx={{ display: "flex", alignItems: "center", width: "100%" }}>
              <Typography variant="subtitle2" sx={{ flex: 1 }}>
                {test.title}
              </Typography>
              {results[test.name] && (
                <Chip
                  icon={
                    results[test.name].success ? <CheckCircle /> : <Error />
                  }
                  label={results[test.name].success ? "Pass" : "Fail"}
                  color={results[test.name].success ? "success" : "error"}
                  size="small"
                  sx={{ mr: 2 }}
                />
              )}
              <Button
                size="small"
                startIcon={
                  loading[test.name] ? (
                    <CircularProgress size={16} />
                  ) : (
                    <PlayArrow />
                  )
                }
                onClick={(e) => {
                  e.stopPropagation();
                  runTest(test.name, test.testFn);
                }}
                disabled={loading[test.name]}
              >
                Test
              </Button>
            </Box>
          </AccordionSummary>
          <AccordionDetails>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              {test.description}
            </Typography>
            <TestResult testName={test.name} result={results[test.name]} />
          </AccordionDetails>
        </Accordion>
      ))}
    </Box>
  );
};

export default APITestPanel;
