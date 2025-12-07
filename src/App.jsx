import { useEffect, useState } from "react";
import {
	BrowserRouter as Router,
	Routes,
	Route,
	Navigate,
} from "react-router-dom";
import Layout from "./components/Layout";
import AdminRoute from "./components/AdminRoute";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import SendSMS from "./pages/SendSMS";
import SMSHistory from "./pages/SMSHistory";
import Balance from "./pages/Balance";
import WhatsApp from "./pages/WhatsApp";
import Users from "./pages/Users";

const App = () => {
	const [isAuthenticated, setIsAuthenticated] = useState(false);
	const [loading, setLoading] = useState(true);

	// Function to check authentication
	const checkAuth = () => {
		const token = localStorage.getItem("SMStoken");
		setIsAuthenticated(!!token);
	};

	useEffect(() => {
		// Check if user is authenticated on mount
		checkAuth();
		setLoading(false);

		// Listen for storage changes (for multi-tab support)
		const handleStorageChange = () => {
			checkAuth();
		};

		window.addEventListener("storage", handleStorageChange);

		// Custom event for same-tab login
		window.addEventListener("login", checkAuth);
		window.addEventListener("logout", checkAuth);

		return () => {
			window.removeEventListener("storage", handleStorageChange);
			window.removeEventListener("login", checkAuth);
			window.removeEventListener("logout", checkAuth);
		};
	}, []);

	if (loading) {
		return (
			<div className="min-h-screen flex items-center justify-center">
				<div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
			</div>
		);
	}

	return (
		<Router>
			<Routes>
				<Route
					path="/login"
					element={
						isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />
					}
				/>
				<Route
					path="/"
					element={
						isAuthenticated ? <Layout /> : <Navigate to="/login" replace />
					}
				>
					<Route index element={<Navigate to="/dashboard" replace />} />
					<Route path="dashboard" element={<Dashboard />} />
					<Route path="send-sms" element={<SendSMS />} />
					<Route path="history" element={<SMSHistory />} />
					<Route path="balance" element={<Balance />} />
					<Route path="whatsapp" element={<WhatsApp />} />
					<Route
						path="users"
						element={
							<AdminRoute>
								<Users />
							</AdminRoute>
						}
					/>
				</Route>
				<Route path="*" element={<Navigate to="/login" replace />} />
			</Routes>
		</Router>
	);
};

export default App;
