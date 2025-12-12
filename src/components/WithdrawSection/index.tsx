import { FC, useCallback, useEffect, useMemo, useState } from "react";
import { useAccount } from "wagmi";
import { TokenForm } from "../TokenForm";
import { TokenTable } from "../Table";
import { Loader2 } from "lucide-react";
import { useAaveBalances } from "@/hooks/useAaveBalances";
import { TOKENS } from "@/hooks/constants";

export const WithdrawSection: FC = () => {
  const [selectedTokenFromTable, setSelectedTokenFromTable] = useState<
    string | null
  >(null);

  const { address, isConnected } = useAccount();
  const { positions, loading } = useAaveBalances();

  const filteredTokens = useMemo(
    () => TOKENS.filter((t) => positions[t.symbol] > 0),
    [TOKENS, positions]
  );

  const filteredPositions = useMemo(() => {
    const result: Record<string, number> = {};

    Object.keys(positions).forEach((symbol) => {
      if (positions[symbol] > 0) result[symbol] = positions[symbol];
    });

    return result;
  }, [positions]);

  const handleTokenSelect = useCallback((tokenSymbol: string) => {
    setSelectedTokenFromTable(tokenSymbol);
  }, []);

  const onCopyToClipboard = useCallback((text: string) => {
    navigator.clipboard.writeText(text);
  }, []);

  useEffect(() => {
    if (!isConnected) {
      setSelectedTokenFromTable(null);
    }
  }, [isConnected]);

  return (
    <div className="flex flex-col gap-6 w-full">
      <div className="bg-white rounded-2xl border p-5 w-full">
        <h1 className="text-xl font-bold">Your positions (aTokens)</h1>
        <p className="mt-2 text-gray-600">
          View your deposited assets and interest-bearing aTokens
        </p>
        <div className="mt-6">
          {loading && (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          )}
          {!loading && !filteredTokens.length && (
            <div className="text-center py-8 text-gray-500">
              No positions found. Deposit tokens to see them here.
            </div>
          )}
          {!loading && filteredTokens.length && (
            <TokenTable
              balances={filteredPositions}
              loading={loading}
              tokens={filteredTokens}
              onCopy={onCopyToClipboard}
              onTokenSelect={handleTokenSelect}
              selectedToken={selectedTokenFromTable}
            />
          )}
        </div>
      </div>
      <TokenForm
        title="Withdraw"
        description="Withdraw your tokens from Aave"
        disabled={!isConnected || !address}
        selectedTokenFromTable={selectedTokenFromTable}
        onTokenSelect={handleTokenSelect}
        isWithdraw={true}
      />
    </div>
  );
};
