import { Navigate } from "react-router-dom";

const AdminRoute = ({ children }) => {
	const userStr = localStorage.getItem("SMSuser");

	if (!userStr) {
		return <Navigate to="/login" replace />;
	}

	try {
		const user = JSON.parse(userStr);

		// Backend returns 1 for admin, 0 for non-admin
		if (user.is_admin !== 1 && user.is_admin !== true) {
			return <Navigate to="/dashboard" replace />;
		}

		return children;
	} catch (error) {
		return <Navigate to="/login" replace />;
	}
};

export default AdminRoute;
