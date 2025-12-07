import { useTranslation } from "react-i18next";
import {
	Modal,
	ModalContent,
	ModalHeader,
	ModalBody,
	ModalFooter,
	Button,
	Input,
	Select,
	SelectItem,
	Checkbox,
} from "@heroui/react";

export const AddUserModal = ({
	isOpen,
	onClose,
	formData,
	setFormData,
	onSubmit,
	isLoading,
}) => {
	const { t } = useTranslation();

	return (
		<Modal isOpen={isOpen} onClose={onClose} size="2xl">
			<ModalContent>
				<ModalHeader>{t("users.addUser")}</ModalHeader>
				<ModalBody>
					<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
						<Input
							label={t("users.username")}
							placeholder={t("users.usernamePlaceholder")}
							value={formData.username}
							onChange={(e) =>
								setFormData({ ...formData, username: e.target.value })
							}
							isRequired
						/>
						<Input
							label={t("users.password")}
							type="password"
							placeholder={t("users.passwordPlaceholder")}
							value={formData.password}
							onChange={(e) =>
								setFormData({ ...formData, password: e.target.value })
							}
							isRequired
						/>
						<Input
							label={t("users.name")}
							placeholder={t("users.namePlaceholder")}
							value={formData.name}
							onChange={(e) =>
								setFormData({ ...formData, name: e.target.value })
							}
							isRequired
						/>
						<Input
							label={t("users.phone")}
							placeholder={t("users.phonePlaceholder")}
							value={formData.phone_number}
							onChange={(e) =>
								setFormData({ ...formData, phone_number: e.target.value })
							}
						/>
						<Input
							label={t("users.balance")}
							type="number"
							placeholder="0"
							value={formData.balance}
							onChange={(e) =>
								setFormData({
									...formData,
									balance: parseInt(e.target.value) || 0,
								})
							}
						/>
						<Input
							label={t("users.pricePerMsg")}
							type="number"
							placeholder="0"
							value={formData.price_per_msg}
							onChange={(e) =>
								setFormData({
									...formData,
									price_per_msg: parseInt(e.target.value) || 0,
								})
							}
						/>
						<Select
							label={t("users.plan")}
							selectedKeys={[formData.plane]}
							onChange={(e) =>
								setFormData({ ...formData, plane: e.target.value })
							}
						>
							<SelectItem key="prepaid" value="prepaid">
								{t("users.prepaid")}
							</SelectItem>
							<SelectItem key="postpaid" value="postpaid">
								{t("users.postpaid")}
							</SelectItem>
						</Select>
						<div className="flex items-center">
							<Checkbox
								isSelected={formData.is_admin}
								onValueChange={(value) =>
									setFormData({ ...formData, is_admin: value })
								}
							>
								{t("users.isAdmin")}
							</Checkbox>
						</div>
					</div>
				</ModalBody>
				<ModalFooter>
					<Button variant="flat" onPress={onClose}>
						{t("users.cancel")}
					</Button>
					<Button color="primary" onPress={onSubmit} isLoading={isLoading}>
						{t("users.create")}
					</Button>
				</ModalFooter>
			</ModalContent>
		</Modal>
	);
};

export const EditUserModal = ({
	isOpen,
	onClose,
	formData,
	setFormData,
	onSubmit,
	isLoading,
}) => {
	const { t } = useTranslation();

	return (
		<Modal isOpen={isOpen} onClose={onClose} size="2xl">
			<ModalContent>
				<ModalHeader>{t("users.editUser")}</ModalHeader>
				<ModalBody>
					<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
						<Input
							label={t("users.username")}
							placeholder={t("users.usernamePlaceholder")}
							value={formData.username}
							onChange={(e) =>
								setFormData({ ...formData, username: e.target.value })
							}
							isRequired
						/>
						<Input
							label={t("users.password")}
							type="password"
							placeholder={t("users.passwordPlaceholder")}
							value={formData.password}
							onChange={(e) =>
								setFormData({ ...formData, password: e.target.value })
							}
							description={t("users.passwordOptional")}
						/>
						<Input
							label={t("users.name")}
							placeholder={t("users.namePlaceholder")}
							value={formData.name}
							onChange={(e) =>
								setFormData({ ...formData, name: e.target.value })
							}
							isRequired
						/>
						<Input
							label={t("users.phone")}
							placeholder={t("users.phonePlaceholder")}
							value={formData.phone_number}
							onChange={(e) =>
								setFormData({ ...formData, phone_number: e.target.value })
							}
						/>
						<Input
							label={t("users.balance")}
							type="number"
							placeholder="0"
							value={formData.balance}
							onChange={(e) =>
								setFormData({
									...formData,
									balance: parseInt(e.target.value) || 0,
								})
							}
						/>
						<Input
							label={t("users.pricePerMsg")}
							type="number"
							placeholder="0"
							value={formData.price_per_msg}
							onChange={(e) =>
								setFormData({
									...formData,
									price_per_msg: parseInt(e.target.value) || 0,
								})
							}
						/>
						<Select
							label={t("users.plan")}
							selectedKeys={[formData.plane]}
							onChange={(e) =>
								setFormData({ ...formData, plane: e.target.value })
							}
						>
							<SelectItem key="prepaid" value="prepaid">
								{t("users.prepaid")}
							</SelectItem>
							<SelectItem key="postpaid" value="postpaid">
								{t("users.postpaid")}
							</SelectItem>
						</Select>
						<div className="flex items-center">
							<Checkbox
								isSelected={formData.is_admin}
								onValueChange={(value) =>
									setFormData({ ...formData, is_admin: value })
								}
							>
								{t("users.isAdmin")}
							</Checkbox>
						</div>
					</div>
				</ModalBody>
				<ModalFooter>
					<Button variant="flat" onPress={onClose}>
						{t("users.cancel")}
					</Button>
					<Button color="primary" onPress={onSubmit} isLoading={isLoading}>
						{t("users.update")}
					</Button>
				</ModalFooter>
			</ModalContent>
		</Modal>
	);
};

export const DeleteUserModal = ({
	isOpen,
	onClose,
	user,
	onSubmit,
	isLoading,
}) => {
	const { t } = useTranslation();

	return (
		<Modal isOpen={isOpen} onClose={onClose}>
			<ModalContent>
				<ModalHeader>{t("users.deleteUser")}</ModalHeader>
				<ModalBody>
					<p>
						{t("users.deleteConfirm")} <strong>{user?.name}</strong>?
					</p>
					<p className="text-danger text-sm mt-2">{t("users.deleteWarning")}</p>
				</ModalBody>
				<ModalFooter>
					<Button variant="flat" onPress={onClose}>
						{t("users.cancel")}
					</Button>
					<Button color="danger" onPress={onSubmit} isLoading={isLoading}>
						{t("users.delete")}
					</Button>
				</ModalFooter>
			</ModalContent>
		</Modal>
	);
};

export const UpdateBalanceModal = ({
	isOpen,
	onClose,
	user,
	balanceData,
	setBalanceData,
	onSubmit,
	isLoading,
}) => {
	const { t } = useTranslation();

	return (
		<Modal isOpen={isOpen} onClose={onClose}>
			<ModalContent>
				<ModalHeader>{t("users.updateBalance")}</ModalHeader>
				<ModalBody>
					<p className="mb-4">
						{t("users.currentBalance")}: <strong>{user?.balance}</strong>
					</p>
					<Select
						label={t("users.operation")}
						selectedKeys={[balanceData.operation]}
						onChange={(e) =>
							setBalanceData({ ...balanceData, operation: e.target.value })
						}
					>
						<SelectItem key="add" value="add">
							{t("users.add")}
						</SelectItem>
						<SelectItem key="subtract" value="subtract">
							{t("users.subtract")}
						</SelectItem>
						<SelectItem key="set" value="set">
							{t("users.set")}
						</SelectItem>
					</Select>
					<Input
						label={t("users.amount")}
						type="number"
						placeholder="0"
						value={balanceData.balance}
						onChange={(e) =>
							setBalanceData({
								...balanceData,
								balance: parseInt(e.target.value) || 0,
							})
						}
						className="mt-4"
					/>
				</ModalBody>
				<ModalFooter>
					<Button variant="flat" onPress={onClose}>
						{t("users.cancel")}
					</Button>
					<Button color="primary" onPress={onSubmit} isLoading={isLoading}>
						{t("users.update")}
					</Button>
				</ModalFooter>
			</ModalContent>
		</Modal>
	);
};
