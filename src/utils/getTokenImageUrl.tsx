export const getTokenImageUrl = (symbol: string) => {
  const baseUrl = "https://cryptologos.cc/logos";
  const imageMap: Record<string, string> = {
    USDC: `${baseUrl}/usd-coin-usdc-logo.png`,
    DAI: `${baseUrl}/multi-collateral-dai-dai-logo.png`,
    USDT: `${baseUrl}/tether-usdt-logo.png`,
    WETH: `${baseUrl}/ethereum-eth-logo.png`,
    WBTC: `${baseUrl}/wrapped-bitcoin-wbtc-logo.png`,
    LINK: `${baseUrl}/chainlink-link-logo.png`,
    AAVE: `${baseUrl}/aave-aave-logo.png`,
  };

  return imageMap[symbol] || `${baseUrl}/ethereum-eth-logo.png`;
};
