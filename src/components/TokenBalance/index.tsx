import { useAccount } from "wagmi";
import { TokenCard } from "../TokenCard";
import { TOKENS } from "@/hooks/constants";
import { useAaveBalances } from "@/hooks/useAaveBalances";

export const TokensBalance = () => {
  const { address, isConnected } = useAccount();
  const { balances } = useAaveBalances();

  return (
    <>
      <h1 className="mb-2">Your tokens (available to deposit)</h1>
      {!isConnected || !address ? (
        <div className="bg-white rounded-2xl border border-gray-200">
          <h2 className="p-9 text-gray-400 text-center">
            Connect your wallet to view balances
          </h2>
        </div>
      ) : (
        <div className="flex flex-col gap-3 divide-y divide-gray-100">
          {TOKENS.map((token) => (
            <TokenCard
              key={token.symbol}
              symbol={token.symbol}
              name={token.name}
              address={token.address}
              decimals={token.decimals}
              balance={balances[token.symbol] || 0}
            />
          ))}
        </div>
      )}
    </>
  );
};
