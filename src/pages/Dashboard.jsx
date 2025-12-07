import React, { useEffect, useState, useRef } from "react";
import { useTranslation } from "react-i18next";
import {
	Card,
	CardBody,
	CardHeader,
	Spinner,
	Input,
	Textarea,
	Button,
	Chip,
	Progress,
	Table,
	TableHeader,
	TableColumn,
	TableBody,
	TableRow,
	TableCell,
} from "@heroui/react";
import {
	Send,
	CheckCircle,
	XCircle,
	TrendingUp,
	MessageSquare,
	Phone,
	X,
	Upload,
	Download,
} from "lucide-react";
import { SMSApi } from "../api/axios";
import { toast } from "react-toastify";
import * as XLSX from "xlsx";

const Dashboard = () => {
	const { t, i18n } = useTranslation();
	const isRTL = i18n.language === "ar";
	const [stats, setStats] = useState({
		totalSent: 0,
		delivered: 0,
		failed: 0,
		sent: 0,
		thisMonth: 0,
	});
	const [loading, setLoading] = useState(true);

	// SendSMS states
	const [phoneNumber, setPhoneNumber] = useState("");
	const [phoneNumbers, setPhoneNumbers] = useState([]);
	const [message, setMessage] = useState("");
	const [sendingLoading, setSendingLoading] = useState(false);
	const [uploadedMessages, setUploadedMessages] = useState([]);
	const fileInputRef = useRef(null);

	useEffect(() => {
		fetchDashboardStats();
	}, []);

	const fetchDashboardStats = async () => {
		try {
			// Check if token exists
			const token = localStorage.getItem("SMStoken");

			if (!token) {
				toast.error("No authentication token found. Please login again.");
				setLoading(false);
				return;
			}

			const response = await SMSApi.get("/sms/statistics");
			const faild =
				response.data.statistics.filter((item) => item.statusCode === 300)[0]
					?.count || 0;
			const delivered =
				response.data.statistics.filter((item) => item.statusCode === 201)[0]
					?.count || 0;
			const sent =
				response.data.statistics.filter((item) => item.statusCode === 200)[0]
					?.count ||
				0 +
					response.data.statistics.filter((item) => item.statusCode === 301)[0]
						?.count ||
				0;

			setStats({
				totalSent: sent + delivered,
				delivered: delivered,
				failed: faild,
				sent: sent,
				thisMonth: delivered,
			});
		} catch (error) {
			if (error.response?.status === 401) {
				// Don't auto-logout immediately - let user see the error
				toast.error(
					error.response?.data?.message ||
						"Authentication failed. Please check your credentials or contact support."
				);
			} else {
				toast.error(
					error.response?.data?.message ||
						"Failed to fetch dashboard statistics"
				);
			}
		} finally {
			setLoading(false);
		}
	};

	// SendSMS functions
	const maxLength = 160;
	const messageLength = message.length;
	const messagesCount = Math.ceil(messageLength / maxLength) || 1;

	const addPhoneNumber = () => {
		if (phoneNumber.trim() && !phoneNumbers.includes(phoneNumber.trim())) {
			setPhoneNumbers([...phoneNumbers, phoneNumber.trim()]);
			setPhoneNumber("");
		}
	};

	const removePhoneNumber = (number) => {
		setPhoneNumbers(phoneNumbers.filter((n) => n !== number));
	};

	const handleKeyPress = (e) => {
		if (e.key === "Enter") {
			e.preventDefault();
			addPhoneNumber();
		}
	};

	// Download template Excel file
	const downloadTemplate = () => {
		// Create workbook and worksheet manually to ensure text formatting
		const wb = XLSX.utils.book_new();
		const wsData = [
			["phone_number", "message"],
			["+967xxxxxxxxx", "اكتب نص الرسالة"],
		];

		const ws = XLSX.utils.aoa_to_sheet(wsData);

		// Set column widths
		ws["!cols"] = [
			{ wch: 20 }, // phone_number column width
			{ wch: 30 }, // message column width
		];

		// Force all cells to be text format with explicit cell type
		const range = XLSX.utils.decode_range(ws["!ref"]);
		for (let R = range.s.r; R <= range.e.r; ++R) {
			for (let C = range.s.c; C <= range.e.c; ++C) {
				const cellAddress = XLSX.utils.encode_cell({ r: R, c: C });
				if (!ws[cellAddress]) continue;

				// Set cell type to string and add text format
				ws[cellAddress].t = "s";
				ws[cellAddress].z = "@"; // @ is the Excel format code for text
			}
		}

		XLSX.utils.book_append_sheet(wb, ws, "SMS Template");
		XLSX.writeFile(wb, "sms_template.xlsx");
		toast.success(t("dashboard.templateDownloaded"));
	};

	// Handle Excel file upload
	const handleFileUpload = (e) => {
		const file = e.target.files[0];
		if (!file) return;

		const reader = new FileReader();
		reader.onload = (event) => {
			try {
				const data = new Uint8Array(event.target.result);
				const workbook = XLSX.read(data, { type: "array" });
				const sheetName = workbook.SheetNames[0];
				const worksheet = workbook.Sheets[sheetName];
				const jsonData = XLSX.utils.sheet_to_json(worksheet);

				// Validate data
				const validMessages = jsonData.filter(
					(row) => row.phone_number && row.message
				);

				if (validMessages.length === 0) {
					toast.error(t("dashboard.noValidData"));
					return;
				}

				setUploadedMessages(validMessages);
				toast.success(
					t("dashboard.fileUploaded", { count: validMessages.length })
				);
			} catch (error) {
				toast.error(t("dashboard.fileUploadError"));
			}
		};
		reader.readAsArrayBuffer(file);
		e.target.value = null; // Reset input
	};

	const handleSendSMS = async () => {
		let messages = [];

		// Check if using Excel upload or manual input
		if (uploadedMessages.length > 0) {
			messages = uploadedMessages.map((row) => ({
				phone_number: row.phone_number.toString(),
				body: row.message,
			}));
		} else {
			if (phoneNumbers.length === 0) {
				toast.error(t("dashboard.addAtLeastOneNumber"));
				return;
			}

			if (!message.trim()) {
				toast.error(t("dashboard.enterMessage"));
				return;
			}

			messages = phoneNumbers.map((number) => ({
				phone_number: number,
				body: message,
			}));
		}

		setSendingLoading(true);
		try {
			await SMSApi.post("/sms/add", { messages });

			toast.success(t("dashboard.smsSentSuccess"));
			setPhoneNumbers([]);
			setMessage("");
			setUploadedMessages([]);
			// Refresh stats after sending
			fetchDashboardStats();
		} catch (error) {
			toast.error(
				error.response?.data?.message || t("dashboard.smsSentFailed")
			);
		} finally {
			setSendingLoading(false);
		}
	};

	const statCards = [
		{
			title: t("dashboard.totalSent"),
			value: stats.totalSent,
			icon: Send,
			color: "primary",
			bgColor: "bg-primary-50",
			iconColor: "text-primary",
		},
		{
			title: t("dashboard.delivered"),
			value: stats.delivered,
			icon: CheckCircle,
			color: "success",
			bgColor: "bg-success-50",
			iconColor: "text-success",
		},

		{
			title: t("dashboard.sent"),
			value: stats.sent,
			icon: Send,
			color: "warning",
			bgColor: "bg-warning-50",
			iconColor: "text-warning",
		},
		{
			title: t("dashboard.failed"),
			value: stats.failed,
			icon: XCircle,
			color: "danger",
			bgColor: "bg-danger-50",
			iconColor: "text-danger",
		},
		// {
		// 	title: t("dashboard.thisMonth"),
		// 	value: stats.thisMonth,
		// 	icon: TrendingUp,
		// 	color: "primary",
		// 	bgColor: "bg-primary-50",
		// 	iconColor: "text-primary",
		// },
	];

	if (loading) {
		return (
			<div className="flex items-center justify-center h-96">
				<Spinner size="lg" color="primary" />
			</div>
		);
	}

	return (
		<div className="space-y-6">
			<div>
				<h1 className="text-3xl font-bold text-foreground">
					{t("dashboard.title")}
				</h1>
				<p className="text-default-500 mt-1">{t("dashboard.description")}</p>
			</div>

			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
				{statCards.map((stat, index) => (
					<Card
						key={index}
						className="shadow-md hover:shadow-lg transition-shadow bg-content1"
					>
						<CardBody className="p-6">
							<div className="flex items-start justify-between gap-3">
								<div className={`flex-1 ${isRTL ? "text-right" : "text-left"}`}>
									<p className="text-sm text-default-500 mb-1">{stat.title}</p>
									<p className="text-2xl font-bold text-foreground">
										{stat.value}
									</p>
								</div>
								<div className={`p-3 rounded-lg ${stat.bgColor}`}>
									<stat.icon className={stat.iconColor} size={24} />
								</div>
							</div>
						</CardBody>
					</Card>
				))}
			</div>

			{/* Send SMS Card */}
			<Card className="shadow-md bg-content1">
				<CardHeader className="pb-0 pt-6 px-6">
					<div
						className={`flex items-center gap-2 ${
							isRTL ? "flex-row-reverse" : ""
						}`}
					>
						<MessageSquare className="text-primary" size={24} />
						<h2 className="text-xl font-bold">{t("dashboard.sendSMS")}</h2>
					</div>
				</CardHeader>
				<CardBody className="px-6 pb-6 space-y-6">
					{/* Excel Upload Section */}
					<div className="space-y-3">
						<div className="flex items-center justify-between">
							<h3 className="text-sm font-semibold text-default-700">
								{t("dashboard.bulkUpload")}
							</h3>
							<Button
								size="sm"
								variant="flat"
								color="primary"
								startContent={<Download size={16} />}
								onClick={downloadTemplate}
							>
								{t("dashboard.downloadTemplate")}
							</Button>
						</div>

						<div className="flex gap-2">
							<input
								ref={fileInputRef}
								type="file"
								accept=".xlsx,.xls"
								onChange={handleFileUpload}
								className="hidden"
							/>
							<Button
								color="secondary"
								variant="bordered"
								startContent={<Upload size={20} />}
								onClick={() => fileInputRef.current?.click()}
								className="flex-1"
							>
								{t("dashboard.uploadExcel")}
							</Button>
							{uploadedMessages.length > 0 && (
								<Chip color="success" variant="flat">
									{uploadedMessages.length} {t("dashboard.messagesLoaded")}
								</Chip>
							)}
						</div>

						{uploadedMessages.length > 0 && (
							<div className="space-y-3">
								<div className="bg-success-50 dark:bg-success-100/10 p-3 rounded-lg">
									<div className="flex items-center justify-between">
										<p className="text-sm text-success-700 dark:text-success-500">
											{t("dashboard.excelUploadSuccess", {
												count: uploadedMessages.length,
											})}
										</p>
										<Button
											size="sm"
											variant="light"
											color="danger"
											onClick={() => setUploadedMessages([])}
										>
											{t("dashboard.clearUpload")}
										</Button>
									</div>
								</div>

								{/* Table to display uploaded messages */}
								<div className="border border-divider rounded-lg overflow-hidden">
									<Table
										removeWrapper
										aria-label="Uploaded messages table"
										classNames={{
											th: "bg-content2",
										}}
									>
										<TableHeader>
											<TableColumn className="bg-content2">
												{t("dashboard.phoneNumber")}
											</TableColumn>
											<TableColumn className="bg-content2">
												{t("dashboard.message")}
											</TableColumn>
										</TableHeader>
										<TableBody>
											{uploadedMessages.map((msg, index) => (
												<TableRow key={index}>
													<TableCell className="font-mono">
														{msg.phone_number}
													</TableCell>
													<TableCell className="max-w-md truncate">
														{msg.message}
													</TableCell>
												</TableRow>
											))}
										</TableBody>
									</Table>
								</div>
							</div>
						)}
					</div>

					{/* Divider */}
					{uploadedMessages.length === 0 && (
						<div className="relative">
							<div className="absolute inset-0 flex items-center">
								<div className="w-full border-t border-divider"></div>
							</div>
							<div className="relative flex justify-center text-sm">
								<span className="px-2 bg-content1 text-default-500">
									{t("dashboard.or")}
								</span>
							</div>
						</div>
					)}

					{/* Phone Numbers Input */}
					{uploadedMessages.length === 0 && (
						<div className="space-y-3">
							<div className="flex gap-2 items-center">
								<Input
									type="tel"
									label={t("dashboard.phoneNumber")}
									placeholder={t("dashboard.phoneNumberPlaceholder")}
									value={phoneNumber}
									onChange={(e) => setPhoneNumber(e.target.value)}
									onKeyPress={handleKeyPress}
									startContent={
										<Phone className="text-default-400" size={20} />
									}
									variant="bordered"
									size="sm"
									className="flex-1"
									classNames={{
										input: "text-base",
										label: "text-base",
									}}
								/>
								<Button
									color="primary"
									onClick={addPhoneNumber}
									className="px-6 font-semibold"
									isDisabled={!phoneNumber.trim()}
								>
									{t("dashboard.addNumber")}
								</Button>
							</div>

							{/* Phone Numbers List */}
							{phoneNumbers.length > 0 && (
								<div className="flex flex-wrap gap-2">
									{phoneNumbers.map((number, index) => (
										<Chip
											key={index}
											onClose={() => removePhoneNumber(number)}
											variant="flat"
											color="primary"
											className="text-sm"
										>
											{number}
										</Chip>
									))}
								</div>
							)}
						</div>
					)}

					{/* Message Input */}
					{uploadedMessages.length === 0 && (
						<div className="space-y-3">
							<Textarea
								label={t("dashboard.message")}
								placeholder={t("dashboard.messagePlaceholder")}
								value={message}
								onChange={(e) => setMessage(e.target.value)}
								variant="bordered"
								minRows={6}
								maxRows={10}
								classNames={{
									input: "text-base",
									label: "text-base",
								}}
							/>

							{/* Message Stats */}
							{/* <div className="space-y-2">
							<div className="flex justify-between text-sm">
								<span className="text-default-500">
									{t("dashboard.characters")}: {messageLength} /{" "}
									{maxLength * messagesCount}
								</span>
								<span className="text-default-500">
									{t("dashboard.messages")}: {messagesCount}
								</span>
							</div>
							<Progress
								value={(messageLength / (maxLength * messagesCount)) * 100}
								color={messageLength > maxLength ? "warning" : "primary"}
								className="max-w-full"
							/>
						</div> */}

							{/* Cost Estimate */}
							{/* <div className="p-4 bg-primary-50 rounded-lg">
							<div className="flex justify-between items-center">
								<span className="text-default-700 font-medium">
									{t("dashboard.estimatedCost")}:
								</span>
								<span className="text-xl font-bold text-primary">
									${(phoneNumbers.length * messagesCount * 0.05).toFixed(2)}
								</span>
							</div>
							<p className="text-xs text-default-500 mt-1">
								{phoneNumbers.length} × {messagesCount} × $0.05
							</p>
						</div> */}
						</div>
					)}

					{/* Send Button */}
					<Button
						color="primary"
						size="lg"
						startContent={<Send size={20} />}
						onClick={handleSendSMS}
						isLoading={sendingLoading}
						className="w-full font-semibold"
						isDisabled={
							uploadedMessages.length === 0 &&
							(phoneNumbers.length === 0 || !message.trim())
						}
					>
						{sendingLoading ? t("dashboard.sending") : t("dashboard.send")}
					</Button>
				</CardBody>
			</Card>
		</div>
	);
};

export default Dashboard;
