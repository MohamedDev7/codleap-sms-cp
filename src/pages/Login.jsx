import React, { useState, useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Card, CardBody, CardHeader, Input, Button } from "@heroui/react";
import { User, Lock, Eye, EyeOff } from "lucide-react";
import { AuthContext } from "../store/auth-context";
import { SMSApi } from "../api/axios";
import logo from "../assets/logo1.png";
import logoDark from "../assets/logo-dark.png";
import arLogo from "../assets/ar-light-logo.png";
import arLogoDark from "../assets/ar-dark-logo.png";
import { toast } from "react-toastify";
import LanguageSwitcher from "../components/LanguageSwitcher";
import ThemeSwitcher from "../components/ThemeSwitcher";

const Login = () => {
	const { t, i18n } = useTranslation();
	const [username, setUsername] = useState("");
	const [password, setPassword] = useState("");
	const [loading, setLoading] = useState(false);
	const [showPassword, setShowPassword] = useState(false);
	const [isDark, setIsDark] = useState(false);
	const navigate = useNavigate();
	const { login } = useContext(AuthContext);
	const isRTL = i18n.language === "ar";

	// Track theme changes
	useEffect(() => {
		const checkTheme = () => {
			setIsDark(document.documentElement.classList.contains("dark"));
		};

		checkTheme();

		const observer = new MutationObserver(checkTheme);
		observer.observe(document.documentElement, {
			attributes: true,
			attributeFilter: ["class"],
		});

		return () => observer.disconnect();
	}, []);

	// Get the appropriate logo based on theme and language
	const currentLogo = isRTL
		? isDark
			? arLogoDark
			: arLogo
		: isDark
		? logoDark
		: logo;

	const handleLogin = async (e) => {
		e.preventDefault();
		setLoading(true);

		try {
			const response = await SMSApi.post("/auth/login", {
				username,
				password,
			});

			if (response.data.token) {
				localStorage.setItem("SMStoken", response.data.token);
				localStorage.setItem("SMSuser", JSON.stringify(response.data.user));

				// Dispatch custom event to notify App.jsx of login
				window.dispatchEvent(new Event("login"));

				toast.success(t("login.loginSuccess"));
				navigate("/dashboard");
			} else {
				toast.error(t("login.loginFailed"));
			}
		} catch (error) {
			toast.error(error.response?.data?.message || t("login.loginFailed"));
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="min-h-screen flex items-center justify-center p-4 relative bg-background">
			{/* Theme and Language Switchers in top right corner */}
			<div className="absolute top-4 right-4 flex items-center gap-2">
				<ThemeSwitcher />
				<LanguageSwitcher />
			</div>

			<Card className="w-full max-w-md shadow-2xl border border-black dark:border-white bg-content1">
				<CardHeader className="flex flex-col gap-3 items-center pt-8 pb-6">
					<div className="flex items-center justify-center">
						<img
							src={currentLogo}
							alt="Logo"
							className="h-20 w-auto object-contain"
						/>
					</div>
				</CardHeader>
				<CardBody className="px-8 pb-8">
					<form onSubmit={handleLogin} className="flex flex-col gap-4">
						<Input
							type="text"
							label={t("login.username")}
							placeholder={t("login.usernamePlaceholder")}
							value={username}
							onChange={(e) => setUsername(e.target.value)}
							startContent={<User className="text-default-400" size={20} />}
							variant="bordered"
							isRequired
							classNames={{
								input: "text-base",
								label: "text-base",
							}}
						/>
						<Input
							type={showPassword ? "text" : "password"}
							label={t("login.password")}
							placeholder={t("login.passwordPlaceholder")}
							value={password}
							onChange={(e) => setPassword(e.target.value)}
							startContent={<Lock className="text-default-400" size={20} />}
							endContent={
								<button
									className="focus:outline-none"
									type="button"
									onClick={() => setShowPassword(!showPassword)}
								>
									{showPassword ? (
										<EyeOff className="text-default-400" size={20} />
									) : (
										<Eye className="text-default-400" size={20} />
									)}
								</button>
							}
							variant="bordered"
							isRequired
							classNames={{
								input: "text-base",
								label: "text-base",
							}}
						/>
						<Button
							type="submit"
							color="primary"
							size="lg"
							isLoading={loading}
							className="mt-4 font-semibold"
						>
							{loading ? t("login.loggingIn") : t("login.signIn")}
						</Button>
					</form>
				</CardBody>
			</Card>
		</div>
	);
};

export default Login;
