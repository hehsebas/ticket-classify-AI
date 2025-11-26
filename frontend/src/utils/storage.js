export const getStoredTickets = () => {
  const stored = localStorage.getItem('truora_tickets');
  return stored ? JSON.parse(stored) : [];
};

export const saveTickets = (tickets) => {
  localStorage.setItem('truora_tickets', JSON.stringify(tickets));
};

