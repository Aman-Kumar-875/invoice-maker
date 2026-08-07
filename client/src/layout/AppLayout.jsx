import { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  BottomNavigation,
  BottomNavigationAction,
  Avatar,
  Menu,
  MenuItem,
  Divider,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Dashboard as DashboardIcon,
  Receipt as ReceiptIcon,
  Add as AddIcon,
  Settings as SettingsIcon,
  Inventory as InventoryIcon,
  People as PeopleIcon,
  Logout as LogoutIcon,
  Person as PersonIcon,
  CameraAlt as CameraAltIcon,
} from '@mui/icons-material';
import { useAuth } from '../store/AuthContext';

const drawerWidth = 260;

const navItems = [
  { label: 'Dashboard', path: '/dashboard', icon: <DashboardIcon />, roles: ['super_admin', 'dealer_admin', 'invoice_user'] },
  { label: 'New Invoice', path: '/invoices/new', icon: <AddIcon />, roles: ['super_admin', 'dealer_admin', 'invoice_user'] },
  { label: 'AI Extract', path: '/ai-extract', icon: <CameraAltIcon />, roles: ['super_admin', 'dealer_admin', 'invoice_user'] },
  { label: 'Invoices', path: '/invoices', icon: <ReceiptIcon />, roles: ['super_admin', 'dealer_admin', 'invoice_user'] },
  { label: 'Products', path: '/masters/product', icon: <InventoryIcon />, roles: ['super_admin', 'dealer_admin'] },
  { label: 'Customers', path: '/masters/customer', icon: <PeopleIcon />, roles: ['super_admin', 'dealer_admin'] },
  { label: 'Settings', path: '/settings', icon: <SettingsIcon />, roles: ['super_admin', 'dealer_admin'] },
];

const bottomNavItems = [
  { label: 'Dashboard', path: '/dashboard', icon: <DashboardIcon /> },
  { label: 'New', path: '/invoices/new', icon: <AddIcon /> },
  { label: 'AI', path: '/ai-extract', icon: <CameraAltIcon /> },
  { label: 'Invoices', path: '/invoices', icon: <ReceiptIcon /> },
  { label: 'More', path: '/settings', icon: <SettingsIcon /> },
];

export const AppLayout = () => {
  const { user, logout, isSuperAdmin, isDealerAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);

  const handleDrawerToggle = () => setMobileOpen(!mobileOpen);
  const handleMenuOpen = (e) => setAnchorEl(e.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  const handleLogout = () => {
    handleMenuClose();
    logout();
    navigate('/login');
  };

  const filteredNavItems = navItems.filter((item) => {
    if (isSuperAdmin) return true;
    if (isDealerAdmin) return item.roles.includes('dealer_admin') || item.roles.includes('invoice_user');
    return item.roles.includes('invoice_user');
  });

  const drawer = (
    <Box>
      <Box sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
        <Avatar sx={{ bgcolor: 'primary.main', width: 36, height: 36, fontSize: '1rem' }}>
          {user?.name?.charAt(0) || 'T'}
        </Avatar>
        <Box>
          <Typography variant="body2" fontWeight={600} noWrap>
            {user?.dealer?.name || 'Tractor Invoice'}
          </Typography>
          <Typography variant="caption" color="text.secondary" noWrap>
            {user?.name}
          </Typography>
        </Box>
      </Box>
      <Divider />
      <List sx={{ px: 1 }}>
        {filteredNavItems.map((item) => (
          <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
            <ListItemButton
              selected={location.pathname === item.path || location.pathname.startsWith(item.path + '/')}
              onClick={() => {
                navigate(item.path);
                if (isMobile) setMobileOpen(false);
              }}
              sx={{ borderRadius: 2 }}
            >
              <ListItemIcon sx={{ minWidth: 40 }}>{item.icon}</ListItemIcon>
              <ListItemText primary={item.label} primaryTypographyProps={{ fontSize: '0.9rem' }} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* Desktop Sidebar */}
      {!isMobile && (
        <Drawer
          variant="permanent"
          sx={{
            width: drawerWidth,
            flexShrink: 0,
            '& .MuiDrawer-paper': {
              width: drawerWidth,
              boxSizing: 'border-box',
              borderRight: '1px solid',
              borderColor: 'divider',
            },
          }}
        >
          {drawer}
        </Drawer>
      )}

      {/* Mobile Drawer */}
      {isMobile && (
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            '& .MuiDrawer-paper': { width: drawerWidth, boxSizing: 'border-box' },
          }}
        >
          {drawer}
        </Drawer>
      )}

      <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        {/* Top App Bar */}
        <AppBar position="sticky" color="default" elevation={0} sx={{ borderBottom: '1px solid', borderColor: 'divider' }}>
          <Toolbar>
            {isMobile && (
              <IconButton edge="start" onClick={handleDrawerToggle} sx={{ mr: 1 }}>
                <MenuIcon />
              </IconButton>
            )}
            <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 600 }} noWrap>
              Tractor Invoice AI
            </Typography>
            <IconButton onClick={handleMenuOpen} size="small">
              <Avatar sx={{ width: 34, height: 34, fontSize: '0.9rem', bgcolor: 'primary.main' }}>
                {user?.name?.charAt(0) || 'U'}
              </Avatar>
            </IconButton>
            <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose}>
              <MenuItem disabled>
                <Typography variant="body2" color="text.secondary">{user?.email}</Typography>
              </MenuItem>
              <Divider />
              <MenuItem onClick={() => { handleMenuClose(); navigate('/settings'); }}>
                <ListItemIcon><PersonIcon fontSize="small" /></ListItemIcon>
                Profile & Settings
              </MenuItem>
              <MenuItem onClick={handleLogout}>
                <ListItemIcon><LogoutIcon fontSize="small" /></ListItemIcon>
                Logout
              </MenuItem>
            </Menu>
          </Toolbar>
        </AppBar>

        {/* Main Content */}
        <Box sx={{ flexGrow: 1, p: { xs: 2, sm: 3 }, pb: { xs: 10, md: 3 }, overflow: 'auto' }}>
          <Outlet />
        </Box>

        {/* Mobile Bottom Navigation */}
        {isMobile && (
          <BottomNavigation
            value={bottomNavItems.findIndex((item) => location.pathname === item.path || location.pathname.startsWith(item.path + '/'))}
            onChange={(_e, index) => navigate(bottomNavItems[index].path)}
            sx={{
              position: 'fixed',
              bottom: 0,
              left: 0,
              right: 0,
              borderTop: '1px solid',
              borderColor: 'divider',
              bgcolor: 'background.paper',
              zIndex: 1200,
            }}
          >
            {bottomNavItems.map((item) => (
              <BottomNavigationAction key={item.path} label={item.label} icon={item.icon} />
            ))}
          </BottomNavigation>
        )}
      </Box>
    </Box>
  );
};

export default AppLayout;