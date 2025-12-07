import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useQuery, useMutation, useQueryClient } from "react-query";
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
	Button,
	Input,
	Spinner,
	Pagination,
	Chip,
	Dropdown,
	DropdownTrigger,
	DropdownMenu,
	DropdownItem,
	Modal,
	ModalContent,
	ModalHeader,
	ModalBody,
	ModalFooter,
	useDisclosure,
} from "@heroui/react";
import {
	Users as UsersIcon,
	Search,
	Plus,
	MoreVertical,
	Edit,
	Trash2,
	Wallet,
	UserCheck,
	UserX,
} from "lucide-react";
import { toast } from "react-toastify";
import {
	getAllUsers,
	createUser,
	updateUser,
	deleteUser,
	updateUserBalance,
	searchUsers,
} from "../api/serverApi";
import {
	AddUserModal,
	EditUserModal,
	DeleteUserModal,
	UpdateBalanceModal,
} from "../components/UserModals";

const Users = () => {
	const { t } = useTranslation();
	const queryClient = useQueryClient();
	const [page, setPage] = useState(1);
	const [limit] = useState(10);
	const [searchQuery, setSearchQuery] = useState("");
	const [selectedUser, setSelectedUser] = useState(null);
	const [isSearching, setIsSearching] = useState(false);

	// Modals
	const {
		isOpen: isAddOpen,
		onOpen: onAddOpen,
		onClose: onAddClose,
	} = useDisclosure();
	const {
		isOpen: isEditOpen,
		onOpen: onEditOpen,
		onClose: onEditClose,
	} = useDisclosure();
	const {
		isOpen: isDeleteOpen,
		onOpen: onDeleteOpen,
		onClose: onDeleteClose,
	} = useDisclosure();
	const {
		isOpen: isBalanceOpen,
		onOpen: onBalanceOpen,
		onClose: onBalanceClose,
	} = useDisclosure();

	// Form states
	const [formData, setFormData] = useState({
		username: "",
		password: "",
		name: "",
		phone_number: "",
		balance: 0,
		price_per_msg: 0,
		plane: "prepaid",
		is_admin: false,
	});
	const [balanceData, setBalanceData] = useState({
		balance: 0,
		operation: "add",
	});

	// Fetch users
	const { data: usersData, isLoading } = useQuery(
		["users", page, limit],
		() => getAllUsers(page, limit),
		{
			keepPreviousData: true,
			onError: () => {
				toast.error(t("users.fetchError"));
			},
		}
	);

	// Search users
	const handleSearch = async () => {
		if (!searchQuery.trim()) {
			setIsSearching(false);
			queryClient.invalidateQueries(["users"]);
			return;
		}

		try {
			setIsSearching(true);
			const response = await searchUsers(searchQuery);
			// Handle search results - you might want to store this in a separate state
			toast.success(
				`${t("users.found")} ${response.data.results} ${t("users.users")}`
			);
		} catch (error) {
			toast.error(t("users.searchError"));
		}
	};

	// Create user mutation
	const createMutation = useMutation(createUser, {
		onSuccess: () => {
			toast.success(t("users.createSuccess"));
			queryClient.invalidateQueries(["users"]);
			onAddClose();
			resetForm();
		},
		onError: (error) => {
			toast.error(error.response?.data?.message || t("users.createError"));
		},
	});

	// Update user mutation
	const updateMutation = useMutation(({ id, data }) => updateUser(id, data), {
		onSuccess: () => {
			toast.success(t("users.updateSuccess"));
			queryClient.invalidateQueries(["users"]);
			onEditClose();
			resetForm();
		},
		onError: (error) => {
			toast.error(error.response?.data?.message || t("users.updateError"));
		},
	});

	// Delete user mutation
	const deleteMutation = useMutation(deleteUser, {
		onSuccess: () => {
			toast.success(t("users.deleteSuccess"));
			queryClient.invalidateQueries(["users"]);
			onDeleteClose();
		},
		onError: (error) => {
			toast.error(error.response?.data?.message || t("users.deleteError"));
		},
	});

	// Update balance mutation
	const balanceMutation = useMutation(
		({ id, balance, operation }) => updateUserBalance(id, balance, operation),
		{
			onSuccess: () => {
				toast.success(t("users.balanceUpdateSuccess"));
				queryClient.invalidateQueries(["users"]);
				onBalanceClose();
				setBalanceData({ balance: 0, operation: "add" });
			},
			onError: (error) => {
				toast.error(
					error.response?.data?.message || t("users.balanceUpdateError")
				);
			},
		}
	);

	const resetForm = () => {
		setFormData({
			username: "",
			password: "",
			name: "",
			phone_number: "",
			balance: 0,
			price_per_msg: 0,
			plane: "prepaid",
			is_admin: false,
		});
	};

	const handleAddUser = () => {
		resetForm();
		onAddOpen();
	};

	const handleEditUser = (user) => {
		setSelectedUser(user);
		setFormData({
			username: user.username,
			password: "",
			name: user.name,
			phone_number: user.phone_number,
			balance: user.balance,
			price_per_msg: user.price_per_msg,
			plane: user.plane,
			is_admin: user.is_admin,
		});
		onEditOpen();
	};

	const handleDeleteUser = (user) => {
		setSelectedUser(user);
		onDeleteOpen();
	};

	const handleUpdateBalance = (user) => {
		setSelectedUser(user);
		setBalanceData({ balance: 0, operation: "add" });
		onBalanceOpen();
	};

	const handleSubmitCreate = () => {
		if (!formData.username || !formData.password || !formData.name) {
			toast.error(t("users.fillRequired"));
			return;
		}
		createMutation.mutate(formData);
	};

	const handleSubmitUpdate = () => {
		if (!formData.username || !formData.name) {
			toast.error(t("users.fillRequired"));
			return;
		}
		const updateData = { ...formData };
		if (!updateData.password) {
			delete updateData.password;
		}
		updateMutation.mutate({ id: selectedUser.id, data: updateData });
	};

	const handleSubmitDelete = () => {
		deleteMutation.mutate(selectedUser.id);
	};

	const handleSubmitBalance = () => {
		if (!balanceData.balance || balanceData.balance <= 0) {
			toast.error(t("users.enterValidBalance"));
			return;
		}
		balanceMutation.mutate({
			id: selectedUser.id,
			balance: balanceData.balance,
			operation: balanceData.operation,
		});
	};

	const users = usersData?.data?.users || [];
	const totalPages = usersData?.data?.totalPages || 1;

	// Get plan chip color
	const getPlanChipColor = (plan) => {
		switch (plan) {
			case "prepaid":
				return "success"; // Green
			case "postpaid":
				return "warning"; // Yellow/Orange
			default:
				return "default"; // Gray
		}
	};

	return (
		<div className="p-4 md:p-6">
			<div className="mb-6">
				<h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
					<UsersIcon className="text-primary" size={32} />
					{t("users.title")}
				</h1>
				<p className="text-default-500 mt-2">{t("users.description")}</p>
			</div>

			<Card className="shadow-md bg-content1">
				<CardHeader className="flex justify-between items-center">
					<div className="flex gap-2 flex-1">
						<Input
							placeholder={t("users.searchPlaceholder")}
							value={searchQuery}
							onChange={(e) => setSearchQuery(e.target.value)}
							onKeyPress={(e) => e.key === "Enter" && handleSearch()}
							startContent={<Search size={18} />}
							className="max-w-md"
						/>
						<Button color="primary" variant="flat" onPress={handleSearch}>
							{t("users.search")}
						</Button>
					</div>
					<Button
						color="primary"
						startContent={<Plus size={20} />}
						onPress={handleAddUser}
					>
						{t("users.addUser")}
					</Button>
				</CardHeader>
				<CardBody>
					{isLoading ? (
						<div className="flex justify-center py-8">
							<Spinner size="lg" />
						</div>
					) : (
						<>
							<Table aria-label="Users table">
								<TableHeader>
									<TableColumn className="bg-content2">
										{t("users.username")}
									</TableColumn>
									<TableColumn className="bg-content2">
										{t("users.name")}
									</TableColumn>
									<TableColumn className="bg-content2">
										{t("users.phone")}
									</TableColumn>
									<TableColumn className="bg-content2">
										{t("users.balance")}
									</TableColumn>
									<TableColumn className="bg-content2">
										{t("users.pricePerMsg")}
									</TableColumn>
									<TableColumn className="bg-content2">
										{t("users.plan")}
									</TableColumn>
									<TableColumn className="bg-content2">
										{t("users.role")}
									</TableColumn>
									<TableColumn className="bg-content2">
										{t("users.actions")}
									</TableColumn>
								</TableHeader>
								<TableBody emptyContent={t("users.noUsers")}>
									{users.map((user) => (
										<TableRow key={user.id}>
											<TableCell>{user.username}</TableCell>
											<TableCell>{user.name}</TableCell>
											<TableCell>{user.phone_number || "-"}</TableCell>
											<TableCell>{user.balance}</TableCell>
											<TableCell>{user.price_per_msg}</TableCell>
											<TableCell>
												<Chip
													size="sm"
													variant="flat"
													color={getPlanChipColor(user.plane)}
												>
													{t(`users.${user.plane}`)}
												</Chip>
											</TableCell>
											<TableCell>
												{user.is_admin ? (
													<Chip
														color="success"
														size="sm"
														variant="flat"
														startContent={<UserCheck size={14} />}
													>
														{t("users.admin")}
													</Chip>
												) : (
													<Chip
														color="default"
														size="sm"
														variant="flat"
														startContent={<UserX size={14} />}
													>
														{t("users.user")}
													</Chip>
												)}
											</TableCell>
											<TableCell>
												<Dropdown>
													<DropdownTrigger>
														<Button isIconOnly size="sm" variant="light">
															<MoreVertical size={18} />
														</Button>
													</DropdownTrigger>
													<DropdownMenu aria-label="User actions">
														<DropdownItem
															key="edit"
															startContent={<Edit size={16} />}
															onPress={() => handleEditUser(user)}
														>
															{t("users.edit")}
														</DropdownItem>
														<DropdownItem
															key="balance"
															startContent={<Wallet size={16} />}
															onPress={() => handleUpdateBalance(user)}
														>
															{t("users.updateBalance")}
														</DropdownItem>
														<DropdownItem
															key="delete"
															className="text-danger"
															color="danger"
															startContent={<Trash2 size={16} />}
															onPress={() => handleDeleteUser(user)}
														>
															{t("users.delete")}
														</DropdownItem>
													</DropdownMenu>
												</Dropdown>
											</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>

							{totalPages > 1 && (
								<div className="flex justify-center mt-4">
									<Pagination
										total={totalPages}
										page={page}
										onChange={setPage}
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

			{/* Modals */}
			<AddUserModal
				isOpen={isAddOpen}
				onClose={onAddClose}
				formData={formData}
				setFormData={setFormData}
				onSubmit={handleSubmitCreate}
				isLoading={createMutation.isLoading}
			/>

			<EditUserModal
				isOpen={isEditOpen}
				onClose={onEditClose}
				formData={formData}
				setFormData={setFormData}
				onSubmit={handleSubmitUpdate}
				isLoading={updateMutation.isLoading}
			/>

			<DeleteUserModal
				isOpen={isDeleteOpen}
				onClose={onDeleteClose}
				user={selectedUser}
				onSubmit={handleSubmitDelete}
				isLoading={deleteMutation.isLoading}
			/>

			<UpdateBalanceModal
				isOpen={isBalanceOpen}
				onClose={onBalanceClose}
				user={selectedUser}
				balanceData={balanceData}
				setBalanceData={setBalanceData}
				onSubmit={handleSubmitBalance}
				isLoading={balanceMutation.isLoading}
			/>
		</div>
	);
};

export default Users;
