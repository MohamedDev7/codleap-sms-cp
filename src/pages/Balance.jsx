import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
	Card,
	CardBody,
	CardHeader,
	Button,
	Input,
	Modal,
	ModalContent,
	ModalHeader,
	ModalBody,
	ModalFooter,
	useDisclosure,
	Spinner,
	Table,
	TableHeader,
	TableColumn,
	TableBody,
	TableRow,
	TableCell,
	Chip,
	Pagination,
	SelectItem,
	Select,
} from "@heroui/react";
import {
	Wallet,
	Plus,
	TrendingUp,
	TrendingDown,
	DollarSign,
	MessageSquare,
} from "lucide-react";
import { SMSApi } from "../api/axios";
import { toast } from "react-toastify";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "react-query";
import { getPayments } from "../api/serverApi";

const Balance = () => {
	const { t } = useTranslation();
	const [searchParams, setSearchParams] = useSearchParams();
	const page = parseInt(searchParams.get("page")) || 1;
	const rowsPerPage = parseInt(searchParams.get("rowsPerPage")) || 5;
	const [pages, setPages] = useState(1);
	const [total, setTotal] = useState("");

	const [loading, setLoading] = useState(true);
	const [topUpAmount, setTopUpAmount] = useState("");
	const { isOpen, onOpen, onOpenChange } = useDisclosure();
	const [data, setData] = useState(null);

	useEffect(() => {
		fetchBalanceData();
	}, []);
	// function
	const updateParams = (params) => {
		setSearchParams({
			page,
			rowsPerPage,

			...params,
		});
	};
	const onRowsPerPageChange = (e) => {
		const newRowsPerPage = Number(e.target.value);
		updateParams({ rowsPerPage: newRowsPerPage.toString(), page: "1" });
	};
	const handlePageChange = (newPage) => {
		updateParams({
			page: newPage.toString(),
			rowsPerPage: rowsPerPage.toString(),
		});
	};

	const fetchBalanceData = async () => {
		setLoading(true);
		try {
			setLoading(true);
			const response = await SMSApi.get("/sms/balance");
			setData(response.data.data);
			setLoading(false);
		} catch (error) {
			toast.error("Failed to fetch balance data");
		} finally {
			setLoading(false);
		}
	};
	const { data: transactions, isLoading: loadingTransactions } = useQuery({
		queryKey: ["getSMSLogs", page - 1, rowsPerPage],
		queryFn: getPayments,
		select: (res) => {
			return res.data;
		},
		onSuccess: (data) => {
			setPages(Math.ceil(data.total / rowsPerPage));
			setTotal(data.total);
		},
	});
	const handleTopUp = async () => {
		if (!topUpAmount || parseFloat(topUpAmount) <= 0) {
			toast.error("Please enter a valid amount");
			return;
		}

		try {
			await SMSApi.post("/balance/topup", {
				amount: parseFloat(topUpAmount),
			});
			toast.success(t("balance.topUpSuccess"));
			setTopUpAmount("");
			onOpenChange();
			fetchBalanceData();
		} catch (error) {
			toast.error(error.response?.data?.message || t("balance.topUpFailed"));
		}
	};

	const getTransactionChip = (type) => {
		return type === "credit" ? (
			<Chip
				color="success"
				variant="flat"
				startContent={<TrendingUp size={16} />}
				size="sm"
			>
				{t("balance.credit")}
			</Chip>
		) : (
			<Chip
				color="danger"
				variant="flat"
				startContent={<TrendingDown size={16} />}
				size="sm"
			>
				{t("balance.debit")}
			</Chip>
		);
	};

	if (loading) {
		return (
			<div className="flex items-center justify-center h-96">
				<Spinner size="lg" color="primary" />
			</div>
		);
	}

	return (
		<div className="space-y-6 max-w-6xl">
			{loading ? (
				<div className="flex items-center justify-center h-96">
					<Spinner size="lg" color="primary" />
				</div>
			) : (
				<>
					<div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
						<div>
							<h1 className="text-3xl font-bold text-foreground">
								{t("balance.title")}
							</h1>
							<p className="text-default-500 mt-1">
								{t("balance.description")}
							</p>
						</div>
						{/* <Button
							color="primary"
							size="lg"
							startContent={<Plus size={20} />}
							onClick={onOpen}
						>
							{t("balance.topUp")}
						</Button> */}
					</div>

					{/* Balance Card */}
					<Card className="shadow-lg bg-gradient-to-br from-primary-500 to-primary-700 bg-content1">
						<CardBody className="p-8">
							<div className="flex items-center justify-between">
								<div className="flex flex-col gap-2 items-start">
									<p className="text-primary-100 text-sm mb-2">
										{data.plane === "prepaid"
											? t("balance.prepaidBalance")
											: t("balance.dueBalance")}
									</p>
									<h2 className="text-5xl font-bold text-white">
										{data.unpaidAmount.toFixed(2)} {t("balance.currency")}
									</h2>
									{/* <p className="text-primary-100 text-md mt-3">
										= {data.unpaidMessages} {t("balance.smsMessages")}
									</p> */}
								</div>
								<div className="p-6 bg-white/20 rounded-full">
									<Wallet className="text-white" size={48} />
								</div>
							</div>
						</CardBody>
					</Card>

					{/* Quick Stats */}
					<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
						<Card className="shadow-md bg-content1">
							<CardBody className="p-6">
								<div className="flex items-center gap-4">
									<div className="p-3 bg-warning-50 rounded-lg">
										<MessageSquare className="text-warning" size={24} />
									</div>
									<div>
										<p className="text-sm text-default-500">
											{t("balance.totalSentMessages")}
										</p>
										<p className="text-2xl font-bold text-foreground">
											{data.totalParts} {t("balance.smsMessages")}
										</p>
									</div>
								</div>
							</CardBody>
						</Card>

						<Card className="shadow-md bg-content1">
							<CardBody className="p-6">
								<div className="flex items-center gap-4">
									<div className="p-3 bg-danger-50 rounded-lg">
										<TrendingDown className="text-danger" size={24} />
									</div>
									<div>
										<p className="text-sm text-default-500">
											{t("balance.totalDue")}
										</p>
										<p className="text-2xl font-bold text-foreground">
											{data.totalDue} {t("balance.currency")}
										</p>
									</div>
								</div>
							</CardBody>
						</Card>
						<Card className="shadow-md bg-content1">
							<CardBody className="p-6">
								<div className="flex items-center gap-4">
									<div className="p-3 bg-success-50 rounded-lg">
										<TrendingUp className="text-success" size={24} />
									</div>
									<div>
										<p className="text-sm text-default-500">
											{t("balance.totalCredits")}
										</p>
										<p className="text-2xl font-bold text-foreground">
											{data.payments} {t("balance.currency")}
										</p>
									</div>
								</div>
							</CardBody>
						</Card>
					</div>

					{/* Transaction History */}
					{loadingTransactions ? (
						<div className="flex items-center justify-center h-96">
							<Spinner size="lg" color="primary" />
						</div>
					) : (
						<Card className="shadow-md bg-content1">
							<CardHeader className="pb-0 pt-6 px-6">
								<div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 w-full ">
									<h2 className="text-xl font-bold">
										{t("balance.transactionHistory")}
									</h2>
									<div className="flex items-center gap-2">
										<span className="text-sm text-default-500">
											{t("history.rowsPerPage")}
										</span>
										<Select
											size="sm"
											selectedKeys={[String(rowsPerPage)]}
											onChange={onRowsPerPageChange}
											className="w-20"
											aria-label="Rows per page"
											variant="bordered"
											color="primary"
										>
											<SelectItem key="5" value="5">
												5
											</SelectItem>
											<SelectItem key="10" value="10">
												10
											</SelectItem>
											<SelectItem key="25" value="25">
												25
											</SelectItem>
											<SelectItem key="50" value="50">
												50
											</SelectItem>
											<SelectItem key="100" value="100">
												100
											</SelectItem>
										</Select>
										<span className="text-sm text-default-500">
											{total > 0
												? `${(page - 1) * rowsPerPage + 1}-${Math.min(
														page * rowsPerPage,
														total
												  )} ${t("history.of")} ${total}`
												: `0 ${t("history.of")} 0`}
										</span>
									</div>
								</div>
							</CardHeader>
							<CardBody className="px-6 pb-6">
								<div className="overflow-x-auto">
									<Table aria-label="Transaction History Table" removeWrapper>
										<TableHeader>
											<TableColumn className="bg-content2">
												{t("history.date")}
											</TableColumn>
											{/* <TableColumn>
												{t("balance.transactionDescription")}
											</TableColumn> */}
											{/* <TableColumn>{t("balance.transactionType")}</TableColumn> */}
											<TableColumn className="bg-content2">
												{t("balance.amount")}
											</TableColumn>
										</TableHeader>
										<TableBody emptyContent={t("balance.noTransactions")}>
											{transactions.payments.map((transaction, index) => (
												<TableRow key={index}>
													<TableCell>
														<div className="flex flex-col">
															<span className="text-sm font-medium">
																{transaction.date}
															</span>
															{/* <span className="text-xs text-default-400">
																{new Date(
																	transaction.createdAt
																).toLocaleTimeString()}
															</span> */}
														</div>
													</TableCell>
													{/* <TableCell>
														<span className="text-sm">
															{transaction.description}
														</span>
													</TableCell> */}
													{/* <TableCell>
														{getTransactionChip(transaction.type)}
													</TableCell> */}
													<TableCell>
														<span className={`font-semibold text-success`}>
															+ {transaction.amount} {t("balance.currency")}
														</span>
													</TableCell>
												</TableRow>
											))}
										</TableBody>
									</Table>
								</div>
								{!loadingTransactions && total > 0 && (
									<div className="flex justify-center mt-4">
										<Pagination
											total={pages}
											page={page}
											onChange={handlePageChange}
											showControls
											color="primary"
											size="lg"
										/>
									</div>
								)}
							</CardBody>
						</Card>
					)}
				</>
			)}
			{/* Top Up Modal */}
			<Modal isOpen={isOpen} onOpenChange={onOpenChange} placement="center">
				<ModalContent>
					{(onClose) => (
						<>
							<ModalHeader className="flex flex-col gap-1">
								{t("balance.topUpBalance")}
							</ModalHeader>
							<ModalBody>
								<Input
									type="number"
									label={t("balance.amount")}
									placeholder={t("balance.enterAmount")}
									value={topUpAmount}
									onChange={(e) => setTopUpAmount(e.target.value)}
									startContent={
										<DollarSign className="text-default-400" size={20} />
									}
									variant="bordered"
									min="1"
									step="0.01"
									classNames={{
										input: "text-base",
										label: "text-base",
									}}
								/>
								<p className="text-sm text-default-500">
									{t("balance.minimumTopUp")}: $10.00
								</p>
							</ModalBody>
							<ModalFooter>
								<Button color="danger" variant="light" onPress={onClose}>
									{t("balance.cancel")}
								</Button>
								<Button color="primary" onPress={handleTopUp}>
									{t("balance.confirmTopUp")}
								</Button>
							</ModalFooter>
						</>
					)}
				</ModalContent>
			</Modal>
		</div>
	);
};

export default Balance;
