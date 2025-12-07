import { useState, useEffect } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
	Button,
	Navbar,
	NavbarBrand,
	NavbarContent,
	NavbarItem,
	NavbarMenuToggle,
	NavbarMenu,
	NavbarMenuItem,
	Dropdown,
	DropdownTrigger,
	DropdownMenu,
	DropdownItem,
	Avatar,
} from "@heroui/react";
import {
	LayoutDashboard,
	Send,
	History,
	Wallet,
	Menu,
	X,
	LogOut,
	User,
	Settings,
	MessageCircle,
	Users,
} from "lucide-react";
import LanguageSwitcher from "./LanguageSwitcher";
import ThemeSwitcher from "./ThemeSwitcher";
import logo from "../assets/logo1.png";
import logoDark from "../assets/logo-dark.png";
import arLogo from "../assets/ar-light-logo.png";
import arLogoDark from "../assets/ar-dark-logo.png";

const Layout = () => {
	const { t, i18n } = useTranslation();
	const [isSidebarOpen, setIsSidebarOpen] = useState(false);
	const [isAdmin, setIsAdmin] = useState(false);
	const [isDark, setIsDark] = useState(false);
	const navigate = useNavigate();
	const location = useLocation();
	const isRTL = i18n.language === "ar";

	// Check if user is admin
	const checkAdmin = () => {
		try {
			const userStr = localStorage.getItem("SMSuser");
			if (!userStr) return false;
			const user = JSON.parse(userStr);
			// Backend returns 1 for admin, 0 for non-admin
			return user.is_admin === 1 || user.is_admin === true;
		} catch (error) {
			return false;
		}
	};

	// Update admin status on mount and when storage changes
	useEffect(() => {
		setIsAdmin(checkAdmin());

		const handleStorageChange = () => {
			setIsAdmin(checkAdmin());
		};

		window.addEventListener("storage", handleStorageChange);
		window.addEventListener("login", handleStorageChange);
		window.addEventListener("logout", handleStorageChange);

		return () => {
			window.removeEventListener("storage", handleStorageChange);
			window.removeEventListener("login", handleStorageChange);
			window.removeEventListener("logout", handleStorageChange);
		};
	}, []);

	// Track theme changes
	useEffect(() => {
		const checkTheme = () => {
			setIsDark(document.documentElement.classList.contains("dark"));
		};

		checkTheme();

		// Watch for theme changes
		const observer = new MutationObserver(checkTheme);
		observer.observe(document.documentElement, {
			attributes: true,
			attributeFilter: ["class"],
		});

		return () => observer.disconnect();
	}, []);

	const menuItems = [
		{ name: t("menu.dashboard"), path: "/dashboard", icon: LayoutDashboard },
		// { name: t("menu.sendSMS"), path: "/send-sms", icon: Send },
		{ name: t("menu.smsHistory"), path: "/history", icon: History },
		{ name: t("menu.balance"), path: "/balance", icon: Wallet },
		{ name: t("menu.whatsapp"), path: "/whatsapp", icon: MessageCircle },
		...(isAdmin
			? [{ name: t("menu.users"), path: "/users", icon: Users }]
			: []),
	];

	const handleLogout = () => {
		localStorage.removeItem("SMStoken");
		localStorage.removeItem("SMSuser");

		// Dispatch custom event to notify App.jsx of logout
		window.dispatchEvent(new Event("logout"));

		navigate("/login");
	};

	const isActive = (path) => location.pathname === path;

	const user = JSON.parse(localStorage.getItem("SMSuser") || "{}");

	// Get the appropriate logo based on theme and language
	const currentLogo = isRTL
		? isDark
			? arLogoDark
			: arLogo
		: isDark
		? logoDark
		: logo;

	return (
		<div className="min-h-screen bg-background">
			{/* Top Navbar for Mobile */}
			<Navbar
				isBordered
				className={`lg:hidden ${isRTL ? "flex-row-reverse" : ""}`}
				maxWidth="full"
				isMenuOpen={isSidebarOpen}
				onMenuOpenChange={setIsSidebarOpen}
				style={{
					backgroundColor: isDark ? "#1a1f4a" : "#ffffff",
				}}
				classNames={{
					base: `border-b ${isDark ? "border-[#ffce28]/20" : "border-divider"}`,
					wrapper: "",
					menu: "",
				}}
			>
				<NavbarContent>
					<NavbarMenuToggle
						icon={isSidebarOpen ? <X /> : <Menu />}
						className={isDark ? "text-white" : "text-foreground"}
					/>
					<NavbarBrand>
						<img
							src={currentLogo}
							alt="Logo"
							className="h-10 w-auto object-contain"
						/>
					</NavbarBrand>
				</NavbarContent>

				<NavbarContent justify="end">
					<ThemeSwitcher />
					<LanguageSwitcher />
					<Dropdown placement={isRTL ? "bottom-start" : "bottom-end"}>
						<DropdownTrigger>
							<Avatar
								isBordered
								as="button"
								className="transition-transform"
								color="primary"
								name={user.name || t("common.user")}
								size="sm"
								src={user.avatar}
							/>
						</DropdownTrigger>
						<DropdownMenu aria-label="Profile Actions" variant="flat">
							{/* <DropdownItem
								key="settings"
								startContent={<Settings size={18} />}
							>
								{t("menu.settings")}
							</DropdownItem> */}
							<DropdownItem
								key="logout"
								color="danger"
								startContent={<LogOut size={18} />}
								onClick={handleLogout}
							>
								{t("menu.logout")}
							</DropdownItem>
						</DropdownMenu>
					</Dropdown>
				</NavbarContent>

				<NavbarMenu
					className={isSidebarOpen ? "pt-6" : ""}
					style={{
						backgroundColor: isDark ? "#1a1f4a" : "#ffffff",
					}}
				>
					{menuItems.map((item, index) => (
						<NavbarMenuItem key={`${item.name}-${index}`}>
							<Button
								className={`w-full justify-start ${
									isActive(item.path)
										? "bg-[#ffce28] text-[#0d1338] font-semibold"
										: `bg-transparent hover:bg-[#ffce28]/20 ${
												isDark ? "text-white" : "text-foreground"
										  }`
								}`}
								startContent={<item.icon size={20} />}
								onClick={() => {
									navigate(item.path);
									setIsSidebarOpen(false);
								}}
								size="lg"
							>
								{item.name}
							</Button>
						</NavbarMenuItem>
					))}
				</NavbarMenu>
			</Navbar>

			{/* Top Navbar for Desktop */}
			<Navbar
				isBordered
				className={`hidden lg:flex ${isRTL ? "flex-row-reverse" : ""}`}
				maxWidth="full"
				style={{
					backgroundColor: isDark ? "#1a1f4a" : "#ffffff",
				}}
				classNames={{
					base: `border-b ${isDark ? "border-[#ffce28]/20" : "border-divider"}`,
					wrapper: "",
				}}
			>
				<NavbarContent>
					<NavbarBrand>
						<img
							src={currentLogo}
							alt="Logo"
							className="h-10 w-auto object-contain"
						/>
					</NavbarBrand>
				</NavbarContent>

				<NavbarContent justify="end">
					<ThemeSwitcher />
					<LanguageSwitcher />
					<Dropdown placement={isRTL ? "bottom-start" : "bottom-end"}>
						<DropdownTrigger>
							<Button
								variant="flat"
								className="gap-2"
								startContent={
									<Avatar
										size="sm"
										name={user.name || t("common.user")}
										src={user.avatar}
									/>
								}
							>
								<div className="flex flex-col items-start">
									<span
										className={`text-sm font-semibold ${
											isDark ? "text-white" : ""
										}`}
									>
										{user.name || t("common.user")}
									</span>
								</div>
							</Button>
						</DropdownTrigger>
						<DropdownMenu aria-label="Profile Actions" variant="flat">
							{/* <DropdownItem key="profile" className="h-14 gap-2">
								<p className="font-semibold">Signed in as</p>
								<p className="font-semibold">{user.email}</p>
							</DropdownItem> */}
							{/* <DropdownItem
								key="profile-link"
								startContent={<User size={18} />}
							>
								{t("menu.profile")}
							</DropdownItem> */}
							{/* <DropdownItem
								key="settings"
								startContent={<Settings size={18} />}
							>
								{t("menu.settings")}
							</DropdownItem> */}
							<DropdownItem
								key="logout"
								color="danger"
								startContent={<LogOut size={18} />}
								onClick={handleLogout}
							>
								{t("menu.logout")}
							</DropdownItem>
						</DropdownMenu>
					</Dropdown>
				</NavbarContent>
			</Navbar>

			<div className="flex min-h-screen">
				{/* Sidebar for Desktop */}
				<aside
					className={`hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 ${
						isRTL ? "lg:right-0" : "lg:left-0"
					} lg:top-16 ${isRTL ? "border-l" : "border-r"} ${
						isDark ? "border-[#ffce28]/20" : "border-divider"
					} z-40`}
					style={{
						backgroundColor: isDark ? "#1a1f4a" : "#ffffff",
					}}
				>
					<nav className="flex-1 p-4 space-y-2">
						{menuItems.map((item) => (
							<Button
								key={item.path}
								className={`w-full justify-start ${
									isActive(item.path)
										? "bg-[#ffce28] text-[#0d1338] font-semibold"
										: `bg-transparent hover:bg-[#ffce28]/20 ${
												isDark ? "text-white" : "text-foreground"
										  }`
								}`}
								startContent={<item.icon size={20} />}
								onClick={() => navigate(item.path)}
								size="lg"
							>
								{item.name}
							</Button>
						))}
					</nav>
				</aside>

				{/* Main Content */}
				<main
					className={`flex-1 w-full ${
						isRTL ? "lg:mr-64" : "lg:ml-64"
					} lg:mt-16 p-4 lg:p-8 min-h-screen`}
				>
					<Outlet />
				</main>
			</div>
		</div>
	);
};

export default Layout;
