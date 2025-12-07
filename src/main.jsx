import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.min.css";
import { QueryClient, QueryClientProvider } from "react-query";
import AuthContextProvider from "./store/auth-context.jsx";
import "./i18n/config";

import App from "./App.jsx";
import { HeroUIProvider } from "@heroui/react";
const ukLocale = "en-GB";
Intl.NumberFormat.defaultLocale = ukLocale;
Intl.DateTimeFormat.defaultLocale = ukLocale;

// Override default Date formatting
const originalToLocaleDateString = Date.prototype.toLocaleDateString;
Date.prototype.toLocaleDateString = function (locale, options) {
	return originalToLocaleDateString.call(
		this,
		locale || ukLocale,
		options || {
			day: "2-digit",
			month: "2-digit",
			year: "numeric",
		}
	);
};

const queryClient = new QueryClient({
	defaultOptions: {
		queries: {
			suspense: false,
			refetchOnWindowFocus: false,
			cacheTime: 0,
		},
	},
});

ReactDOM.createRoot(document.getElementById("root")).render(
	<React.StrictMode>
		<QueryClientProvider client={queryClient}>
			<AuthContextProvider>
				<HeroUIProvider>
					<main className="light text-foreground bg-background">
						<App />
					</main>
				</HeroUIProvider>
				<ToastContainer />
			</AuthContextProvider>
		</QueryClientProvider>
	</React.StrictMode>
);
