import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
	Card,
	CardBody,
	CardHeader,
	Button,
	Spinner,
	Chip,
} from "@heroui/react";
import { MessageCircle, CheckCircle, XCircle, RefreshCw } from "lucide-react";
import { toast } from "react-toastify";
import {
	getWhatsAppQR,
	getWhatsAppStatus,
	disconnectWhatsApp,
} from "../api/serverApi";
import io from "socket.io-client";
import { QRCodeSVG } from "qrcode.react";

const WhatsApp = () => {
	const { t } = useTranslation();
	const [qrCode, setQrCode] = useState(null);
	const [status, setStatus] = useState("disconnected");
	const [loading, setLoading] = useState(true);
	const [socket, setSocket] = useState(null);

	useEffect(() => {
		// Get user data - adjust the key name based on how you store user data
		const userData = JSON.parse(localStorage.getItem("SMSuser") || "{}");
		const userId = userData?.id;

		if (!userId) {
			console.error("❌ No user ID found in localStorage!");
			toast.error("User not logged in");
			setLoading(false);
			return;
		}

		console.log("👤 User ID:", userId);

		// Initialize Socket.IO connection
		const newSocket = io("http://localhost:9091", {
			transports: ["websocket"],
			auth: {
				token: localStorage.getItem("SMStoken"),
			},
		});

		newSocket.on("connect", () => {
			console.log("✅ Socket.IO connected:", newSocket.id);

			// ✅ CRITICAL: Register with userId to receive WhatsApp updates
			console.log("📝 Registering user:", userId);
			newSocket.emit("register", userId);
		});

		newSocket.on("whatsapp-status", (data) => {
			console.log("📱 WhatsApp status update:", data);
			setStatus(data.status);

			if (data.status === "connected") {
				setQrCode(null);
				toast.success(t("whatsapp.connectedSuccess"));
			} else if (data.status === "disconnected") {
				setQrCode(null);
			}
		});

		newSocket.on("whatsapp-qr", (data) => {
			console.log("📱 WhatsApp QR received");
			if (data.qr) {
				setQrCode(data.qr);
				setStatus("connecting");
			}
		});

		newSocket.on("disconnect", () => {
			console.log("❌ Socket.IO disconnected");
		});

		newSocket.on("connect_error", (error) => {
			console.error("❌ Socket.IO connection error:", error);
		});

		setSocket(newSocket);

		// Fetch initial status
		fetchStatus();

		return () => {
			console.log("🔌 Closing Socket.IO connection");
			newSocket.close();
		};
	}, []);

	const fetchStatus = async () => {
		try {
			setLoading(true);
			const response = await getWhatsAppStatus();
			console.log("Status response:", response.data);
			setStatus(response.data.status || "disconnected");
		} catch (error) {
			console.error("Error fetching status:", error);
			toast.error(t("whatsapp.fetchStatusError"));
		} finally {
			setLoading(false);
		}
	};

	const handleGetQR = async () => {
		try {
			setLoading(true);
			setStatus("connecting");
			const response = await getWhatsAppQR();
			console.log("QR response:", response.data);

			if (response.data.qr) {
				setQrCode(response.data.qr);
			} else if (response.data.message === "Already connected") {
				setStatus("connected");
				toast.info(t("whatsapp.alreadyConnected"));
			}
		} catch (error) {
			console.error("Error getting QR:", error);
			toast.error(t("whatsapp.getQRError"));
			setStatus("disconnected");
		} finally {
			setLoading(false);
		}
	};

	const handleDisconnect = async () => {
		try {
			setLoading(true);
			await disconnectWhatsApp();
			setStatus("disconnected");
			setQrCode(null);
			toast.success(t("whatsapp.disconnectedSuccess"));
		} catch (error) {
			console.error("Error disconnecting:", error);
			toast.error(t("whatsapp.disconnectError"));
		} finally {
			setLoading(false);
		}
	};

	const getStatusChip = () => {
		if (status === "connected") {
			return (
				<Chip
					color="success"
					variant="flat"
					startContent={<CheckCircle size={16} />}
					size="lg"
				>
					{t("whatsapp.statusConnected")}
				</Chip>
			);
		} else if (status === "connecting") {
			return (
				<Chip
					color="warning"
					variant="flat"
					startContent={<Spinner size="sm" />}
					size="lg"
				>
					{t("whatsapp.statusConnecting")}
				</Chip>
			);
		} else {
			return (
				<Chip
					color="danger"
					variant="flat"
					startContent={<XCircle size={16} />}
					size="lg"
				>
					{t("whatsapp.statusDisconnected")}
				</Chip>
			);
		}
	};

	return (
		<div className="p-4 md:p-6 max-w-4xl mx-auto">
			<div className="mb-6">
				<h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
					<MessageCircle className="text-primary" size={32} />
					{t("whatsapp.title")}
				</h1>
				<p className="text-default-500 mt-2">{t("whatsapp.description")}</p>
			</div>

			<Card className="mb-6 shadow-md bg-content1">
				<CardHeader className="flex justify-between items-center">
					<h2 className="text-xl font-semibold">
						{t("whatsapp.connectionStatus")}
					</h2>
					{getStatusChip()}
				</CardHeader>
				<CardBody>
					<div className="space-y-4">
						{loading && !qrCode && (
							<div className="flex justify-center py-8">
								<Spinner size="lg" />
							</div>
						)}

						{!loading && status === "disconnected" && !qrCode && (
							<div className="text-center py-8">
								<p className="text-default-600 mb-4">
									{t("whatsapp.notConnectedMessage")}
								</p>
								<Button
									color="primary"
									size="lg"
									startContent={<MessageCircle size={20} />}
									onClick={handleGetQR}
								>
									{t("whatsapp.connectButton")}
								</Button>
							</div>
						)}

						{qrCode && status === "connecting" && (
							<div className="text-center py-8">
								<p className="text-default-600 mb-4 font-semibold">
									{t("whatsapp.scanQRMessage")}
								</p>
								<div className="flex justify-center mb-4">
									<div className="p-4 bg-white rounded-lg border-4 border-primary">
										<QRCodeSVG value={qrCode} size={256} level="M" />
									</div>
								</div>
								<p className="text-sm text-default-500">
									{t("whatsapp.scanInstructions")}
								</p>
								<Button
									color="default"
									variant="flat"
									size="sm"
									startContent={<RefreshCw size={16} />}
									onClick={handleGetQR}
									className="mt-4"
								>
									{t("whatsapp.refreshQR")}
								</Button>
							</div>
						)}

						{status === "connected" && (
							<div className="text-center py-8">
								<CheckCircle className="text-success mx-auto mb-4" size={64} />
								<p className="text-lg font-semibold text-success mb-2">
									{t("whatsapp.connectedMessage")}
								</p>
								<p className="text-default-600 mb-6">
									{t("whatsapp.readyToSend")}
								</p>
								<Button
									color="danger"
									variant="flat"
									startContent={<XCircle size={20} />}
									onClick={handleDisconnect}
								>
									{t("whatsapp.disconnectButton")}
								</Button>
							</div>
						)}
					</div>
				</CardBody>
			</Card>

			<Card className="shadow-md bg-content1">
				<CardHeader>
					<h2 className="text-xl font-semibold">
						{t("whatsapp.howToConnect")}
					</h2>
				</CardHeader>
				<CardBody>
					<ol className="list-decimal list-inside space-y-2 text-default-600">
						<li>{t("whatsapp.step1")}</li>
						<li>{t("whatsapp.step2")}</li>
						<li>{t("whatsapp.step3")}</li>
						<li>{t("whatsapp.step4")}</li>
					</ol>
				</CardBody>
			</Card>
		</div>
	);
};

export default WhatsApp;
