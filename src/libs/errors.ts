export const handleError = (error: Error) => {
  console.error(error);
  alert(error.message);
};
