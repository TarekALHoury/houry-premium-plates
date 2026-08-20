export const plates = [
  { id: 1, number: '111', code: 'B', category: 'Triple', price: 18500, digits: 3, featured: true, status: 'available' },
  { id: 2, number: '7777', code: 'G', category: 'Repeated', price: 14200, digits: 4, featured: true, status: 'available' },
  { id: 3, number: '10 010', code: 'D', category: 'Pattern', price: 9800, digits: 5, featured: false, status: 'available' },
  { id: 4, number: '88 888', code: 'B', category: 'Repeated', price: 22000, digits: 5, featured: true, status: 'available' },
  { id: 5, number: '12 321', code: 'G', category: 'Palindrome', price: 12500, digits: 5, featured: false, status: 'available' },
  { id: 6, number: '2024', code: 'D', category: 'Year', price: 7600, digits: 4, featured: false, status: 'available' },
  { id: 7, number: '555', code: 'B', category: 'Triple', price: 16000, digits: 3, featured: false, status: 'sold' },
  { id: 8, number: '11 111', code: 'G', category: 'Repeated', price: 21000, digits: 5, featured: false, status: 'sold' },
  { id: 9, number: '45 654', code: 'D', category: 'Palindrome', price: 10500, digits: 5, featured: false, status: 'sold' },
]

export const formatPrice = (price) => new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD', maximumFractionDigits: 0,
}).format(price)

