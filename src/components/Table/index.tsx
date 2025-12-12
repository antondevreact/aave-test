import { FC } from "react";
import { Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { truncateAddress } from "@/utils/truncateAddress";
import { TABLE_HEADERS } from "./constants";

interface IToken {
  symbol: string;
  address: string;
  decimals: number;
  aTokenAddress: string;
  name: string;
}

interface ITokenTableProps {
  tokens: IToken[];
  balances: Record<string, number>;
  loading: boolean;
  onCopy: (address: string) => void;
  onTokenSelect?: (tokenSymbol: string) => void;
  selectedToken?: string | null;
  showWithdrawButton?: boolean;
}

export const TokenTable: FC<ITokenTableProps> = ({
  tokens,
  balances,
  loading,
  onCopy,
  onTokenSelect,
  selectedToken = null,
}) => {
  const handleRowClick = (tokenSymbol: string) => {
    if (onTokenSelect) {
      onTokenSelect(tokenSymbol);
    }
  };

  const handleWithdrawClick = (e: React.MouseEvent, tokenSymbol: string) => {
    e.stopPropagation();

    if (onTokenSelect) {
      onTokenSelect(tokenSymbol);
    }
  };

  return (
    <Table>
      <TableHeader>
        <TableRow>
          {TABLE_HEADERS.map((header) => (
            <TableHead key={header}>{header}</TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {tokens.map((token) => (
          <TableRow
            key={token.symbol}
            className={`cursor-pointer transition-colors ${
              selectedToken === token.symbol
                ? "bg-blue-50 hover:bg-blue-100"
                : "hover:bg-gray-50"
            }`}
            onClick={() => handleRowClick(token.symbol)}
          >
            <TableCell className="font-medium">
              <div className="flex items-center gap-2">
                {token.symbol}
                {selectedToken === token.symbol && (
                  <span className="text-xs text-blue-600 font-normal">
                    (selected)
                  </span>
                )}
              </div>
            </TableCell>
            <TableCell className="flex items-center gap-2 text-xs">
              <div className="flex items-center gap-1">
                <span>{truncateAddress(token.address)}</span>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-6 w-6"
                  onClick={(e) => {
                    e.stopPropagation();
                    onCopy(token.address);
                  }}
                >
                  <Copy className="w-3 h-3" />
                </Button>
              </div>
            </TableCell>
            <TableCell>
              {loading ? (
                <span className="text-gray-400">Loading...</span>
              ) : (
                <span className="font-medium">
                  {balances[token.symbol]?.toFixed(4) || "0.0000"}
                </span>
              )}
            </TableCell>
            <TableCell>
              <Button
                size="sm"
                variant="outline"
                onClick={(e) => handleWithdrawClick(e, token.symbol)}
                className="min-w-[100px]"
              >
                Withdraw
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};
