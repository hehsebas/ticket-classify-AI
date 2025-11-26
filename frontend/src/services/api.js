import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

export const fetchClientes = () => axios.get(`${API_URL}/clientes`);

export const fetchClienteInfo = (nombre) => axios.get(`${API_URL}/cliente/${nombre}`);

export const clasificarTicket = (data) => axios.post(`${API_URL}/clasificar`, data);

export const submitFeedback = (data) => axios.post(`${API_URL}/feedback`, data);

