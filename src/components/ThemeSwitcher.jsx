import { Button } from "@heroui/react";
import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

const ThemeSwitcher = () => {
	const [theme, setTheme] = useState("light");

	useEffect(() => {
		// Check for saved theme preference or default to 'light'
		const savedTheme = localStorage.getItem("theme") || "light";
		setTheme(savedTheme);
		if (savedTheme === "dark") {
			document.documentElement.classList.add("dark");
		} else {
			document.documentElement.classList.remove("dark");
		}
	}, []);

	const toggleTheme = () => {
		const newTheme = theme === "light" ? "dark" : "light";
		setTheme(newTheme);
		localStorage.setItem("theme", newTheme);
		if (newTheme === "dark") {
			document.documentElement.classList.add("dark");
		} else {
			document.documentElement.classList.remove("dark");
		}
	};

	return (
		<Button
			isIconOnly
			variant="light"
			onClick={toggleTheme}
			aria-label="Toggle theme"
			className="text-foreground dark:text-white"
		>
			{theme === "light" ? <Moon size={20} /> : <Sun size={20} />}
		</Button>
	);
};

export default ThemeSwitcher;
