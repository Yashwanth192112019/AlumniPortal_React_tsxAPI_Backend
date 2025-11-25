import { Navigate, Outlet } from "react-router-dom";
import { tokenstore } from "./tokenstore";
import { Navbar } from "../components/Navbar";
import { Box } from '@mui/material';

type Props = {
  roles?: string[];
  redirectTo?: string;
};

export default function ProtectedRoute({ roles, redirectTo = "/login" }: Props) {
  const token = tokenstore.get();
  if (!token) return <Navigate to={redirectTo} replace />;

  if (roles?.length) {
    const role = tokenstore.getrole();
    if (!role || !roles.includes(role)) {
      return <Navigate to="/forbidden" replace />;
    }
  }

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', background: '#f5f7fa' }}>
      <Navbar />
      <Box component="main" sx={{ flexGrow: 1, overflow: 'auto' }}>
        <Outlet />
      </Box>
    </Box>
  );
}
