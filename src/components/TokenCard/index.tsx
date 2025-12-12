import { getTokenImageUrl } from "@/utils/getTokenImageUrl";
import { truncateAddress } from "@/utils/truncateAddress";
import { Button } from "../ui/button";
import { useAccount } from "wagmi";
import { useToken } from "@/contexts/TokenContex";
import { cn } from "@/lib/utils";

interface ITokenCardProps {
  symbol: string;
  name: string;
  address: string;
  decimals: number;
  balance: number;
}

export const TokenCard = ({
  symbol,
  name,
  address,
  decimals,
  balance,
}: ITokenCardProps) => {
  const { isConnected } = useAccount();
  const { setSelectedToken, selectedToken } = useToken();

  const isSelected = selectedToken === symbol;
  const formattedBalance = balance.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: decimals,
  });

  const handleDepositClick = () => {
    if (isConnected) {
      setSelectedToken(symbol);
    }
  };

  return (
    <div
      className={cn(
        "p-4 transition-colors border rounded-2xl",
        isSelected
          ? "border-blue-500 bg-blue-50"
          : "border-gray-200 hover:bg-gray-50",
        !isConnected && "opacity-60"
      )}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <img
            src={getTokenImageUrl(symbol)}
            alt={symbol}
            className="w-12 h-12"
          />
          <div className="flex flex-col items-start gap-2">
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold text-gray-900">{symbol}</span>
              <span className="text-gray-600 text-sm">{name}</span>
            </div>
            <div className="text-gray-700">
              <div className="flex items-center gap-1">
                <span className="text-gray-500">Available:</span>
                <span className="font-semibold text-lg">
                  {formattedBalance}
                </span>
              </div>
              <div className="flex items-center text-gray-500 text-sm">
                <span>Contract:</span>
                <span className="px-1 font-mono">
                  {truncateAddress(address)}
                </span>
              </div>
            </div>
          </div>
        </div>
        <Button
          onClick={handleDepositClick}
          disabled={!isConnected}
          variant="outline"
          className="min-w-[100px]"
        >
          Deposit
        </Button>
      </div>
    </div>
  );
};
