export type DemoOrder = {
  code: string;
  performanceLabel: string;
  seats: string[];
  totalAmount: number;
  paid: boolean;
};

const key = 'hon-viet:demo:v1';

function orders(): DemoOrder[] {
  const data = JSON.parse(localStorage.getItem(key) || '[]');
  return Array.isArray(data) ? data : [];
}

export function saveOrder(order: DemoOrder) {
  const other = orders().filter((entry) => entry.code !== order.code);
  localStorage.setItem(key, JSON.stringify([order, ...other].slice(0, 20)));
}

export function findOrder(code: string) {
  return orders().find((entry) => entry.code === code.trim().toUpperCase());
}
