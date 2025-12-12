import { useAccount } from "wagmi";
import { TokensBalance } from "../TokenBalance";
import { TokenForm } from "../TokenForm";

export const DepositSection = () => {
  const { address, isConnected } = useAccount();

  return (
    <div className="flex flex-col gap-6 w-full">
      <TokensBalance />
      <TokenForm
        title="Deposit"
        description="Deposit your tokens into Aave to start earning interest"
        disabled={!isConnected || !address}
      />
    </div>
  );
};
