import { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Avatar,
  Tabs,
  Tab,
  Card,
  CardContent,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  TextField,
  Grid,
  IconButton,
  Chip,
} from "@mui/material";
import {
  Person,
  Email,
  CalendarToday,
  Settings,
  Security,
  Notifications,
  TrendingUp,
  AccountBalance,
  History,
  Edit,
  Save,
  Cancel,
} from "@mui/icons-material";
import { useAuth } from "../contexts/AuthContext";

const UserPage = ({ open, onClose }) => {
  const { user, updateUser } = useAuth();
  const [currentTab, setCurrentTab] = useState(0);
  const [editMode, setEditMode] = useState(false);

  // More robust user data handling
  const displayName =
    user?.firstName && user?.lastName
      ? `${user.firstName} ${user.lastName}`
      : user?.name
      ? user.name
      : user?.username
      ? user.username
      : "User";

  const firstNameValue =
    user?.firstName || user?.name?.split(" ")[0] || user?.username || "";
  const lastNameValue = user?.lastName || user?.name?.split(" ")[1] || "";

  const [editedUser, setEditedUser] = useState({
    firstName: firstNameValue,
    lastName: lastNameValue,
    email: user?.email || "",
  });

  const handleTabChange = (event, newValue) => {
    setCurrentTab(newValue);
  };

  const handleEditToggle = () => {
    if (editMode) {
      setEditedUser({
        firstName: firstNameValue,
        lastName: lastNameValue,
        email: user?.email || "",
      });
    }
    setEditMode(!editMode);
  };

  const handleSave = () => {
    // Update user logic would go here
    console.log("Saving user data:", editedUser);
    setEditMode(false);
  };

  const handleInputChange = (field) => (event) => {
    setEditedUser({
      ...editedUser,
      [field]: event.target.value,
    });
  };

  const TabPanel = ({ children, value, index }) => (
    <div hidden={value !== index}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          color: "white",
        },
      }}
    >
      <DialogTitle sx={{ borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <Avatar
            sx={{
              width: 60,
              height: 60,
              bgcolor: "rgba(255, 255, 255, 0.2)",
              fontSize: "1.5rem",
              fontWeight: "bold",
            }}
          >
            {firstNameValue?.charAt(0)?.toUpperCase()}
            {lastNameValue?.charAt(0)?.toUpperCase()}
          </Avatar>
          <Box>
            <Typography variant="h5" fontWeight="bold">
              {displayName}
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.8 }}>
              {user?.email || "No email available"}
            </Typography>
          </Box>
          <Box sx={{ ml: "auto" }}>
            <IconButton onClick={handleEditToggle} sx={{ color: "white" }}>
              {editMode ? <Cancel /> : <Edit />}
            </IconButton>
            {editMode && (
              <IconButton onClick={handleSave} sx={{ color: "white" }}>
                <Save />
              </IconButton>
            )}
          </Box>
        </Box>
      </DialogTitle>

      <DialogContent sx={{ p: 0 }}>
        <Tabs
          value={currentTab}
          onChange={handleTabChange}
          variant="fullWidth"
          sx={{
            borderBottom: "1px solid rgba(255,255,255,0.1)",
            "& .MuiTab-root": {
              color: "rgba(255,255,255,0.7)",
              "&.Mui-selected": {
                color: "white",
              },
            },
          }}
        >
          <Tab icon={<Person />} label="Profile" />
          <Tab icon={<TrendingUp />} label="Portfolio" />
          <Tab icon={<History />} label="Activity" />
          <Tab icon={<Settings />} label="Settings" />
        </Tabs>

        <TabPanel value={currentTab} index={0}>
          <Card sx={{ bgcolor: "rgba(255,255,255,0.1)", color: "white" }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Personal Information
              </Typography>
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="First Name"
                    value={editMode ? editedUser.firstName : firstNameValue}
                    onChange={handleInputChange("firstName")}
                    disabled={!editMode}
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        color: "white",
                        "& fieldset": {
                          borderColor: "rgba(255,255,255,0.3)",
                        },
                        "&:hover fieldset": {
                          borderColor: "rgba(255,255,255,0.5)",
                        },
                        "&.Mui-focused fieldset": {
                          borderColor: "white",
                        },
                      },
                      "& .MuiInputLabel-root": {
                        color: "rgba(255,255,255,0.7)",
                      },
                    }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Last Name"
                    value={editMode ? editedUser.lastName : lastNameValue}
                    onChange={handleInputChange("lastName")}
                    disabled={!editMode}
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        color: "white",
                        "& fieldset": {
                          borderColor: "rgba(255,255,255,0.3)",
                        },
                        "&:hover fieldset": {
                          borderColor: "rgba(255,255,255,0.5)",
                        },
                        "&.Mui-focused fieldset": {
                          borderColor: "white",
                        },
                      },
                      "& .MuiInputLabel-root": {
                        color: "rgba(255,255,255,0.7)",
                      },
                    }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Email"
                    value={editMode ? editedUser.email : user?.email}
                    onChange={handleInputChange("email")}
                    disabled={!editMode}
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        color: "white",
                        "& fieldset": {
                          borderColor: "rgba(255,255,255,0.3)",
                        },
                        "&:hover fieldset": {
                          borderColor: "rgba(255,255,255,0.5)",
                        },
                        "&.Mui-focused fieldset": {
                          borderColor: "white",
                        },
                      },
                      "& .MuiInputLabel-root": {
                        color: "rgba(255,255,255,0.7)",
                      },
                    }}
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </TabPanel>

        <TabPanel value={currentTab} index={1}>
          <Card sx={{ bgcolor: "rgba(255,255,255,0.1)", color: "white" }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Your Portfolio
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.8 }}>
                Portfolio features will be available soon. Track your favorite
                cryptocurrencies and investments here.
              </Typography>
              <Box sx={{ mt: 2 }}>
                <Chip
                  icon={<AccountBalance />}
                  label="Portfolio Value: $0.00"
                  sx={{
                    bgcolor: "rgba(255,255,255,0.2)",
                    color: "white",
                  }}
                />
              </Box>
            </CardContent>
          </Card>
        </TabPanel>

        <TabPanel value={currentTab} index={2}>
          <Card sx={{ bgcolor: "rgba(255,255,255,0.1)", color: "white" }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Recent Activity
              </Typography>
              <List>
                <ListItem>
                  <ListItemIcon sx={{ color: "white" }}>
                    <CalendarToday />
                  </ListItemIcon>
                  <ListItemText
                    primary="Account Created"
                    secondary={new Date(user?.createdAt).toLocaleDateString()}
                    sx={{
                      "& .MuiListItemText-secondary": {
                        color: "rgba(255,255,255,0.7)",
                      },
                    }}
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon sx={{ color: "white" }}>
                    <Email />
                  </ListItemIcon>
                  <ListItemText
                    primary="Last Login"
                    secondary="Today"
                    sx={{
                      "& .MuiListItemText-secondary": {
                        color: "rgba(255,255,255,0.7)",
                      },
                    }}
                  />
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </TabPanel>

        <TabPanel value={currentTab} index={3}>
          <Card sx={{ bgcolor: "rgba(255,255,255,0.1)", color: "white" }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Account Settings
              </Typography>
              <List>
                <ListItem>
                  <ListItemIcon sx={{ color: "white" }}>
                    <Security />
                  </ListItemIcon>
                  <ListItemText
                    primary="Security"
                    secondary="Change password, enable 2FA"
                    sx={{
                      "& .MuiListItemText-secondary": {
                        color: "rgba(255,255,255,0.7)",
                      },
                    }}
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon sx={{ color: "white" }}>
                    <Notifications />
                  </ListItemIcon>
                  <ListItemText
                    primary="Notifications"
                    secondary="Manage your notification preferences"
                    sx={{
                      "& .MuiListItemText-secondary": {
                        color: "rgba(255,255,255,0.7)",
                      },
                    }}
                  />
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </TabPanel>
      </DialogContent>

      <DialogActions
        sx={{ borderTop: "1px solid rgba(255,255,255,0.1)", p: 2 }}
      >
        <Button onClick={onClose} sx={{ color: "white" }}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default UserPage;
