export const truncateAddress = (address: string) => {
  if (!address || address.length < 10) return "N/A";

  return `${address.slice(0, 6)}...${address.slice(-4)}`;
};
