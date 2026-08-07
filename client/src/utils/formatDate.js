import dayjs from 'dayjs';

export const formatDate = (value, pattern = 'DD MMM YYYY') => {
  if (!value) return '-';
  return dayjs(value).format(pattern);
};

export default formatDate;
