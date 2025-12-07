import React, { useState } from "react";
import {
	Card,
	CardBody,
	CardHeader,
	Input,
	Textarea,
	Button,
	Chip,
	Progress,
} from "@heroui/react";
import { Send, Phone, MessageSquare, X, Plus } from "lucide-react";
import { SMSApi } from "../api/axios";
import { toast } from "react-toastify";

const SendSMS = () => {
	const [phoneNumber, setPhoneNumber] = useState("");
	const [phoneNumbers, setPhoneNumbers] = useState([]);
	const [message, setMessage] = useState("");
	const [loading, setLoading] = useState(false);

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

	const handleSendSMS = async () => {
		if (phoneNumbers.length === 0) {
			toast.error("Please add at least one phone number");
			return;
		}

		if (!message.trim()) {
			toast.error("Please enter a message");
			return;
		}

		setLoading(true);

		try {
			const response = await SMSApi.post("/sms/send", {
				recipients: phoneNumbers,
				message: message,
			});

			toast.success(`SMS sent successfully to ${phoneNumbers.length} recipient(s)!`);
			setPhoneNumbers([]);
			setMessage("");
		} catch (error) {
			toast.error(error.response?.data?.message || "Failed to send SMS");
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="space-y-6 max-w-4xl">
			<div>
				<h1 className="text-3xl font-bold text-foreground">Send SMS</h1>
				<p className="text-default-500 mt-1">Send SMS messages to one or multiple recipients</p>
			</div>

			<Card className="shadow-md">
				<CardHeader className="pb-0 pt-6 px-6">
					<div className="flex items-center gap-2">
						<MessageSquare className="text-primary" size={24} />
						<h2 className="text-xl font-bold">Compose Message</h2>
					</div>
				</CardHeader>
				<CardBody className="px-6 pb-6 space-y-6">
					{/* Phone Numbers Input */}
					<div className="space-y-3">
						<div className="flex gap-2">
							<Input
								type="tel"
								label="Phone Number"
								placeholder="Enter phone number (e.g., +1234567890)"
								value={phoneNumber}
								onChange={(e) => setPhoneNumber(e.target.value)}
								onKeyPress={handleKeyPress}
								startContent={<Phone className="text-default-400" size={20} />}
								variant="bordered"
								className="flex-1"
								classNames={{
									input: "text-base",
									label: "text-base",
								}}
							/>
							<Button
								color="primary"
								variant="flat"
								onClick={addPhoneNumber}
								isIconOnly
								className="mt-auto"
							>
								<Plus size={20} />
							</Button>
						</div>

						{/* Phone Numbers List */}
						{phoneNumbers.length > 0 && (
							<div className="flex flex-wrap gap-2 p-4 bg-default-50 rounded-lg">
								{phoneNumbers.map((number, index) => (
									<Chip
										key={index}
										onClose={() => removePhoneNumber(number)}
										variant="flat"
										color="primary"
										endContent={
											<button onClick={() => removePhoneNumber(number)}>
												<X size={16} />
											</button>
										}
									>
										{number}
									</Chip>
								))}
							</div>
						)}

						<p className="text-sm text-default-500">
							Recipients: <span className="font-semibold">{phoneNumbers.length}</span>
						</p>
					</div>

					{/* Message Input */}
					<div className="space-y-3">
						<Textarea
							label="Message"
							placeholder="Type your message here..."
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
						<div className="space-y-2">
							<div className="flex justify-between text-sm">
								<span className="text-default-500">
									Characters: {messageLength} / {maxLength * messagesCount}
								</span>
								<span className="text-default-500">
									Messages: {messagesCount}
								</span>
							</div>
							<Progress
								value={(messageLength / (maxLength * messagesCount)) * 100}
								color={messageLength > maxLength ? "warning" : "primary"}
								className="max-w-full"
							/>
						</div>

						{/* Cost Estimate */}
						<div className="p-4 bg-primary-50 rounded-lg">
							<div className="flex justify-between items-center">
								<span className="text-default-700 font-medium">
									Estimated Cost:
								</span>
								<span className="text-xl font-bold text-primary">
									${(phoneNumbers.length * messagesCount * 0.05).toFixed(2)}
								</span>
							</div>
							<p className="text-xs text-default-500 mt-1">
								{phoneNumbers.length} recipient(s) × {messagesCount} message(s) × $0.05
							</p>
						</div>
					</div>

					{/* Send Button */}
					<Button
						color="primary"
						size="lg"
						startContent={<Send size={20} />}
						onClick={handleSendSMS}
						isLoading={loading}
						className="w-full font-semibold"
						isDisabled={phoneNumbers.length === 0 || !message.trim()}
					>
						{loading ? "Sending..." : "Send SMS"}
					</Button>
				</CardBody>
			</Card>
		</div>
	);
};

export default SendSMS;

