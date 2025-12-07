import { useTranslation } from "react-i18next";
import {
	Dropdown,
	DropdownTrigger,
	DropdownMenu,
	DropdownItem,
	Button,
} from "@heroui/react";
import { Globe } from "lucide-react";
import { useEffect, useState } from "react";

const LanguageSwitcher = () => {
	const { i18n } = useTranslation();
	const [isDark, setIsDark] = useState(false);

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

	const languages = [
		{
			key: "en",
			label: "English",
			flag: "EN",
		},
		{
			key: "ar",
			label: "العربية",
			flag: "AR",
		},
	];

	const currentLanguage = languages.find((lang) => lang.key === i18n.language);

	const handleLanguageChange = (key) => {
		i18n.changeLanguage(key);
	};

	return (
		<Dropdown placement="bottom-end">
			<DropdownTrigger>
				<Button
					variant="light"
					className={`gap-2 ${isDark ? "text-white" : "text-default-500"}`}
				>
					<Globe size={20} />
					<span className="text-lg">{currentLanguage?.flag}</span>
				</Button>
			</DropdownTrigger>
			<DropdownMenu
				aria-label="Language Selection"
				onAction={handleLanguageChange}
				selectedKeys={[i18n.language]}
				selectionMode="single"
			>
				{languages.map((lang) => (
					<DropdownItem key={lang.key} textValue={lang.label}>
						<div className="flex items-center gap-2">
							<span className="text-lg">{lang.flag}</span>
							<span>{lang.label}</span>
						</div>
					</DropdownItem>
				))}
			</DropdownMenu>
		</Dropdown>
	);
};

export default LanguageSwitcher;
