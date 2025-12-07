import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "react-query";
import { getSMSLogs } from "../api/serverApi";
import {
	Card,
	CardBody,
	CardHeader,
	Table,
	TableHeader,
	TableColumn,
	TableBody,
	TableRow,
	TableCell,
	Chip,
	Spinner,
	Pagination,
	Input,
	Select,
	SelectItem,
} from "@heroui/react";
import { History, Search, CheckCircle, XCircle, Clock } from "lucide-react";

const SMSHistory = () => {
	const { t } = useTranslation();
	const [searchParams, setSearchParams] = useSearchParams();
	const page = parseInt(searchParams.get("page")) || 1;
	const rowsPerPage = parseInt(searchParams.get("rowsPerPage")) || 5;
	const [pages, setPages] = useState(1);
	const [total, setTotal] = useState("");
	const [numberFilter, setNumberFilter] = useState(
		searchParams.get("numberFilter") || ""
	);
	const [textFilter, setTextFilter] = useState(
		searchParams.get("textFilter") || ""
	);
	const [statusFilter, setStatusFilter] = useState(
		searchParams.get("statusFilter")
			? searchParams.get("statusFilter").split(",")
			: []
	);

	const { data: messages, isLoading: loading } = useQuery({
		queryKey: [
			"getSMSLogs",
			page - 1,
			rowsPerPage,
			numberFilter,
			textFilter,
			statusFilter,
		],
		queryFn: getSMSLogs,
		select: (res) => {
			return res.data;
		},
		onSuccess: (data) => {
			setPages(Math.ceil(data.total / rowsPerPage));
			setTotal(data.total);
		},
	});

	// function
	const updateParams = (params) => {
		setSearchParams({
			page,
			rowsPerPage,
			numberFilter,
			textFilter,
			statusFilter,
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

	const getStatusChip = (statusCode) => {
		// StatusCode mapping: 200/301 = Sent, 201 = Delivered, 300 = Failed
		let config;

		if (statusCode === 201) {
			config = {
				color: "success",
				icon: CheckCircle,
				label: t("history.statusDelivered"),
			};
		} else if (statusCode === 300) {
			config = {
				color: "danger",
				icon: XCircle,
				label: t("history.statusFailed"),
			};
		} else if (statusCode === 200 || statusCode === 301) {
			config = {
				color: "warning",
				icon: Clock,
				label: t("history.statusSent"),
			};
		} else {
			config = {
				color: "default",
				icon: Clock,
				label: "Unknown",
			};
		}

		const Icon = config.icon;

		return (
			<Chip
				color={config.color}
				variant="flat"
				startContent={<Icon size={16} />}
				size="sm"
			>
				{config.label}
			</Chip>
		);
	};

	// useEffect(() => {
	// 	if (authCtx.currUser) {
	// 		onClose(); // Close dialog when user is logged in
	// 		setUsername(""); // Clear form
	// 		setPassword("");
	// 	}
	// }, [authCtx.currUser, onClose]);

	// const handleExport = async () => {
	// 	try {
	// 		const response = await SMSApi.get("/sms/export", {
	// 			responseType: "blob",
	// 		});
	// 		const url = window.URL.createObjectURL(new Blob([response.data]));
	// 		const link = document.createElement("a");
	// 		link.href = url;
	// 		link.setAttribute(
	// 			"download",
	// 			`sms-history-${new Date().toISOString()}.csv`
	// 		);
	// 		document.body.appendChild(link);
	// 		link.click();
	// 		link.remove();
	// 		toast.success("History exported successfully!");
	// 	} catch (error) {
	// 		toast.error("Failed to export history");
	// 	}
	// };
	return (
		<div className="space-y-6">
			<div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
				<div>
					<h1 className="text-3xl font-bold text-foreground">
						{t("history.title")}
					</h1>
					<p className="text-default-500 mt-1">{t("history.description")}</p>
				</div>
				{/* <Button
					color="primary"
					variant="flat"
					startContent={<Download size={20} />}
					onClick={handleExport}
				>
					Export
				</Button> */}
			</div>

			<Card className="shadow-md bg-content1">
				<CardHeader className="pb-0 pt-6 px-6">
					<div className="flex flex-col gap-4 w-full">
						<div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 w-full ">
							<div className="flex items-center gap-2 min-w-52">
								<History className="text-primary" size={24} />
								<h2 className="text-xl font-bold">{t("history.title")}</h2>
							</div>
							<div className="flex flex-col sm:flex-row gap-2 w-full sm:justify-end  sm:items-center">
								<Input
									placeholder={t("history.searchByNumber")}
									value={numberFilter}
									onChange={(e) => {
										setNumberFilter(e.target.value);
										updateParams({
											numberFilter: e.target.value,
										});
									}}
									startContent={
										<Search className="text-default-400" size={20} />
									}
									variant="bordered"
									size="sm"
									className="max-w-xs"
									classNames={{
										input: "text-sm",
									}}
								/>
								<Input
									placeholder={t("history.searchByText")}
									value={textFilter}
									onChange={(e) => {
										setTextFilter(e.target.value);
										updateParams({
											textFilter: e.target.value,
										});
									}}
									variant="bordered"
									size="sm"
									className="max-w-xs"
									classNames={{
										input: "text-sm",
									}}
								/>
								<Select
									size="sm"
									selectionMode="multiple"
									value={statusFilter}
									onChange={(e) => {
										setStatusFilter(e.target.value);
										updateParams({
											statusFilter: e.target.value,
										});
									}}
									aria-label="Status Filter"
									className="w-48"
									placeholder={t("history.filterByStatus")}
									variant="bordered"
									color="primary"
								>
									<SelectItem key="201">
										{t("history.statusDelivered")}
									</SelectItem>
									<SelectItem key="200,301">
										{t("history.statusSent")}
									</SelectItem>
									<SelectItem key="300">{t("history.statusFailed")}</SelectItem>
								</Select>
							</div>
						</div>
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
					{loading ? (
						<div className="flex items-center justify-center h-64">
							<Spinner size="lg" color="primary" />
						</div>
					) : (
						<>
							<div className="overflow-x-auto">
								<Table
									aria-label="SMS History Table"
									className="min-w-full"
									removeWrapper
								>
									<TableHeader>
										<TableColumn className="bg-content2">
											{t("history.dateTime")}
										</TableColumn>
										<TableColumn className="bg-content2">
											{t("history.recipient")}
										</TableColumn>
										<TableColumn className="bg-content2">
											{t("history.message")}
										</TableColumn>
										<TableColumn className="bg-content2">
											{t("history.status")}
										</TableColumn>
										<TableColumn className="bg-content2">
											{t("history.parts")}
										</TableColumn>
									</TableHeader>
									<TableBody emptyContent={t("history.noMessages")}>
										{(messages?.messages || []).map((msg, index) => (
											<TableRow key={msg.Id || index}>
												<TableCell>
													<div className="flex flex-col">
														<span className="text-sm font-medium">
															{msg.SendTime.split("T")[0].replace(/-/g, "/")}
														</span>
														<span className="text-xs text-default-400">
															{msg.SendTime.split("T")[1].split(".")[0]}
														</span>
													</div>
												</TableCell>
												<TableCell>
													<span className="font-medium">{msg.MessageTo}</span>
												</TableCell>
												<TableCell>
													<span className="text-sm text-default-600 line-clamp-2">
														{msg.MessageText}
													</span>
												</TableCell>
												<TableCell>{getStatusChip(msg.StatusCode)}</TableCell>
												<TableCell>
													<span className="font-semibold ">
														{msg.MessageParts || 1}
													</span>
												</TableCell>
											</TableRow>
										))}
									</TableBody>
								</Table>
							</div>
							{!loading && total > 0 && (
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
						</>
					)}
				</CardBody>
			</Card>
		</div>
	);
};

export default SMSHistory;
