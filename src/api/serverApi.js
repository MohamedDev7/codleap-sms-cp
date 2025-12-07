import { SMSApi } from "./axios";

//SMS API

export const sendMessages = async (data) => {
	const res = await SMSApi.post(`/sms/add`, data);
	return res;
};
export const getSMSLogs = async (data) => {
	const res = await SMSApi.get(
		`/sms/logs?page=${data.queryKey[1]}&limit=${data.queryKey[2]}&number=${data.queryKey[3]}&text=${data.queryKey[4]}&status=${data.queryKey[5]}`
	);
	return res;
};

// WhatsApp API
export const getWhatsAppQR = async () => {
	const res = await SMSApi.get(`/whatsapp`);
	return res;
};

export const getWhatsAppStatus = async () => {
	const res = await SMSApi.get(`/whatsapp/status`);
	return res;
};

export const disconnectWhatsApp = async () => {
	const res = await SMSApi.post(`/whatsapp/disconnect`);
	return res;
};

// Admin - User Management API
export const getAllUsers = async (page = 1, limit = 10) => {
	const res = await SMSApi.get(`/admin/users?page=${page}&limit=${limit}`);
	return res;
};

export const getUser = async (userId) => {
	const res = await SMSApi.get(`/admin/users/${userId}`);
	return res;
};

export const createUser = async (userData) => {
	const res = await SMSApi.post(`/admin/users`, userData);
	return res;
};

export const updateUser = async (userId, userData) => {
	const res = await SMSApi.patch(`/admin/users/${userId}`, userData);
	return res;
};

export const deleteUser = async (userId) => {
	const res = await SMSApi.delete(`/admin/users/${userId}`);
	return res;
};

export const updateUserBalance = async (userId, balance, operation = "set") => {
	const res = await SMSApi.patch(`/admin/users/${userId}/balance`, {
		balance,
		operation,
	});
	return res;
};

export const searchUsers = async (query) => {
	const res = await SMSApi.get(`/admin/users/search?query=${query}`);
	return res;
};
export const getPayments = async (data) => {
	const res = await SMSApi.get(
		`/payments?page=${data.queryKey[1]}&limit=${data.queryKey[2]}`
	);
	return res;
};
// export const getBalance = async (data) => {
// 	const res = await SMSApi.get(`/sms/balance/${data.queryKey[1]}`);
// 	return res;
// };
// export const getAllPays = async () => {
// 	const res = await serverApi.get(`/pay`);
// 	return res;
// };
// export const deletePay = async (id) => {
// 	const res = await serverApi.delete(`/pay/${id}`);
// 	return res;
// };
