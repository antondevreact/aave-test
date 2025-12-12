import { useState, useCallback, useEffect } from "react";
import { useAccount, useReadContracts } from "wagmi";
import { formatUnits } from "viem";
import { usePublicClient } from "wagmi";
import { ERC20_ABI, TOKENS } from "./constants";

export const useAaveBalances = () => {
  const { address, isConnected } = useAccount();
  const publicClient = usePublicClient();

  const [balances, setBalances] = useState<Record<string, number>>({});
  const [positions, setPositions] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(false);

  const balanceContracts = TOKENS.map((token) => ({
    address: token.address,
    abi: ERC20_ABI,
    functionName: "balanceOf" as const,
    args: [address] as const,
  }));

  const { data: balancesData, refetch: refetchBalances } = useReadContracts({
    contracts: balanceContracts,
    query: {
      enabled: !!address && isConnected,
      refetchInterval: 10000,
    },
  });

  const loadPositions = useCallback(async () => {
    if (!address || !publicClient) return;

    try {
      const aTokenBalanceContracts = TOKENS.map((token) => ({
        address: token.aTokenAddress,
        abi: ERC20_ABI,
        functionName: "balanceOf" as const,
        args: [address] as const,
      }));

      const aTokenBalances = await publicClient.multicall({
        contracts: aTokenBalanceContracts,
      });

      const newPositions: Record<string, number> = {};
      TOKENS.forEach((token, index) => {
        try {
          const balanceData = aTokenBalances[index];
          if (balanceData.status === "success") {
            newPositions[token.symbol] = parseFloat(
              formatUnits(balanceData.result as bigint, token.decimals)
            );
          } else {
            newPositions[token.symbol] = 0;
          }
        } catch (error) {
          newPositions[token.symbol] = 0;
        }
      });

      setPositions(newPositions);
    } catch (error) {
      console.error("Error loading positions:", error);
      throw error;
    }
  }, [address, publicClient, balances]);

  useEffect(() => {
    if (balancesData && address) {
      const newBalances: Record<string, number> = {};
      TOKENS.forEach((token, index) => {
        try {
          const balanceData = balancesData[index];
          if (balanceData.status === "success") {
            newBalances[token.symbol] = parseFloat(
              formatUnits(balanceData.result as bigint, token.decimals)
            );
          } else {
            newBalances[token.symbol] = 0;
          }
        } catch (error) {
          newBalances[token.symbol] = 0;
        }
      });
      setBalances(newBalances);
    }
  }, [balancesData, address]);

  const loadAll = useCallback(async () => {
    if (!address) return;

    setLoading(true);
    try {
      await Promise.all([loadPositions(), refetchBalances()]);
    } catch (error) {
      console.error("Error loading balances:", error);
      
      throw error;
    } finally {
      setLoading(false);
    }
  }, [address, loadPositions, refetchBalances]);

  useEffect(() => {
    if (address && isConnected) {
      loadAll();
    }
  }, [address, isConnected, loadAll]);

  return {
    balances,
    positions,
    loading,
    loadBalances: loadAll,
    loadPositions,
    refetchBalances,
  };
};
