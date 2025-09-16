
export const formatDate = (date: Date, formatStr: string) => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const d = new Date(date);
  
  if (formatStr === 'MMM d') {
    return `${months[d.getMonth()]} ${d.getDate()}`;
  }
  
  if (formatStr === 'PPP') {
    return `${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
  }
  
  return d.toLocaleDateString();
};
