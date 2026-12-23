import axios from 'axios';

type PriceEmpirePortfolio = {
  slug?: string;
  name?: string;
  currency?: string;
};

type PriceEmpirePortfolioAverageCost = {
  portfolioName: string;
  currency?: string;
  itemName: string;
  quantity: number;
  averageCost?: number;
};

function normalisePortfolioIdentifier(value: string) {
  return value.normalize('NFKC').toLocaleLowerCase().replace(/\s+/g, ' ').trim();
}

type PriceEmpirePortfolioItem = {
  market_hash_name?: string;
  holdings?: number | string;
  quantity?: number | string;
  portfolio_transactions?: unknown;
  stats?: {
    holdings?: number | string;
  };
};

type PriceEmpireTransaction = Record<string, unknown>;

type FifoTransaction = {
  itemName: string;
  type: 'buy' | 'sell';
  quantity: number;
  price: number;
  timestamp: number;
  index: number;
};

function asArray<T>(value: unknown): T[] {
  if (Array.isArray(value)) return value as T[];
  if (value && typeof value === 'object' && Array.isArray((value as { data?: unknown }).data)) {
    return (value as { data: T[] }).data;
  }
  return [];
}

function getQuantity(item: PriceEmpirePortfolioItem) {
  const quantity = Number(item.stats?.holdings ?? item.holdings ?? item.quantity ?? 0);
  return Number.isFinite(quantity) && quantity > 0 ? quantity : 0;
}

function getTransactionItemName(transaction: PriceEmpireTransaction) {
  const item = transaction.item as PriceEmpireTransaction | undefined;
  const assetItem = transaction.asset_item as PriceEmpireTransaction | undefined;
  const asset = transaction.asset as PriceEmpireTransaction | undefined;
  const assetItemAsset = assetItem?.asset as PriceEmpireTransaction | undefined;
  const itemName = transaction.market_hash_name
    ?? item?.market_hash_name
    ?? assetItem?.market_hash_name
    ?? asset?.market_hash_name
    ?? assetItemAsset?.market_hash_name;
  return typeof itemName === 'string' && itemName.trim() ? itemName.trim() : null;
}

function normaliseTransaction(transaction: PriceEmpireTransaction, index: number): FifoTransaction | null {
  const rawType = String(transaction.type ?? transaction.transaction_type ?? transaction.action ?? '').toLowerCase();
  const type = rawType === 'buy' || rawType === 'purchase' ? 'buy'
    : rawType === 'sell' || rawType === 'sale' ? 'sell'
      : null;
  const itemName = getTransactionItemName(transaction);
  const quantity = Number(transaction.quantity ?? transaction.qty ?? transaction.count);
  const price = Number(transaction.price);
  const rawDate = transaction.date ?? transaction.created_at ?? transaction.transaction_date;
  const timestamp = typeof rawDate === 'number' ? rawDate : Date.parse(String(rawDate || ''));
  if (!type || !itemName || !Number.isFinite(quantity) || quantity <= 0 || !Number.isFinite(price) || price < 0 || !Number.isFinite(timestamp)) {
    return null;
  }
  // PriceEmpire transaction prices use minor currency units. Convert them once
  // before calculating the value of the remaining FIFO lots.
  return { itemName, type, quantity, price: price / 100, timestamp, index };
}

function getExportTransactions(value: unknown, output: PriceEmpireTransaction[] = []) {
  if (!value || typeof value !== 'object') return output;
  if (Array.isArray(value)) {
    value.forEach((entry) => getExportTransactions(entry, output));
    return output;
  }
  const record = value as Record<string, unknown>;
  const transactionList = record.transactions ?? record.portfolio_transactions;
  if (Array.isArray(transactionList)) {
    transactionList.forEach((transaction) => {
      if (transaction && typeof transaction === 'object') output.push(transaction as PriceEmpireTransaction);
    });
  }
  // The export groups transactions differently across PriceEmpire API versions.
  // Search its data, portfolio and item containers without treating other arrays
  // as transactions.
  ['data', 'portfolio', 'items'].forEach((key) => getExportTransactions(record[key], output));
  return output;
}

/** Calculates the cost basis of the currently held items with first-in, first-out accounting. */
export function calculatePriceEmpireFifoAverageCosts(transactions: PriceEmpireTransaction[]) {
  const byItem = new Map<string, FifoTransaction[]>();
  transactions.forEach((transaction, index) => {
    const normalized = normaliseTransaction(transaction, index);
    if (!normalized) return;
    const itemKey = reportItemKey(normalized.itemName);
    const itemTransactions = byItem.get(itemKey) || [];
    itemTransactions.push(normalized);
    byItem.set(itemKey, itemTransactions);
  });

  const averageCosts = new Map<string, { quantity: number; averageCost: number }>();
  byItem.forEach((itemTransactions, itemKey) => {
    const lots: Array<{ quantity: number; price: number }> = [];
    itemTransactions
      .sort((first, second) => first.timestamp - second.timestamp || first.index - second.index)
      .forEach((transaction) => {
        if (transaction.type === 'buy') {
          lots.push({ quantity: transaction.quantity, price: transaction.price });
          return;
        }
        let quantityToSell = transaction.quantity;
        while (quantityToSell > 0 && lots.length > 0) {
          const lot = lots[0];
          const quantityToRemove = Math.min(lot.quantity, quantityToSell);
          lot.quantity -= quantityToRemove;
          quantityToSell -= quantityToRemove;
          if (lot.quantity === 0) lots.shift();
        }
      });

    const quantity = lots.reduce((total, lot) => total + lot.quantity, 0);
    if (quantity === 0) return;
    const totalCost = lots.reduce((total, lot) => total + (lot.quantity * lot.price), 0);
    averageCosts.set(itemKey, {
      quantity,
      averageCost: Number((totalCost / quantity).toFixed(8)),
    });
  });
  return averageCosts;
}

/** Reads every portfolio available to the API key and adds identical item variants together. */
export async function getPriceEmpirePortfolioItems(apiKey: string, excludedPortfolioIdentifiers: string[] = []) {
  const client = axios.create({
    baseURL: 'https://api.pricempire.com/v4/trader',
    timeout: 20000,
    headers: {
      Authorization: `Bearer ${apiKey}`,
    },
  });
  const portfoliosResponse = await client.get('/portfolios');
  const excludedPortfolios = new Set(
    excludedPortfolioIdentifiers.map(normalisePortfolioIdentifier).filter(Boolean),
  );
  const availablePortfolios = asArray<PriceEmpirePortfolio>(portfoliosResponse.data)
    .filter((portfolio) => typeof portfolio.slug === 'string' && portfolio.slug.length > 0);
  const portfolios = availablePortfolios
    .filter((portfolio) => !excludedPortfolios.has(normalisePortfolioIdentifier(portfolio.slug!)))
    .filter((portfolio) => !portfolio.name || !excludedPortfolios.has(normalisePortfolioIdentifier(portfolio.name)));
  const quantities = new Map<string, number>();
  const portfolioAverageCosts: PriceEmpirePortfolioAverageCost[] = [];

  for (const portfolio of portfolios) {
    const detailResponse = await client.get(`/portfolios/${encodeURIComponent(portfolio.slug!)}`);
    const detail = detailResponse.data as {
      items?: unknown;
      portfolio?: { name?: string; slug?: string; currency?: string };
    };
    const portfolioName = detail.portfolio?.name || portfolio.name || portfolio.slug!;
    const currency = detail.portfolio?.currency || portfolio.currency;
    const detailItems = asArray<PriceEmpirePortfolioItem>(detail?.items);
    let averageCosts = new Map<string, { quantity: number; averageCost: number }>();
    try {
      const exportResponse = await client.get(`/portfolios/${encodeURIComponent(portfolio.slug!)}/export`);
      averageCosts = calculatePriceEmpireFifoAverageCosts(getExportTransactions(exportResponse.data));
    } catch {
      // Some older PriceEmpire keys expose portfolio detail but not the export
      // endpoint. Item-level transaction data is a safe fallback when present.
    }
    const itemTransactionCosts = calculatePriceEmpireFifoAverageCosts(
      detailItems.flatMap((item) => {
        const itemName = item.market_hash_name?.trim();
        return asArray<PriceEmpireTransaction>(item.portfolio_transactions).map((transaction) => ({
          ...transaction,
          market_hash_name: getTransactionItemName(transaction) || itemName,
        }));
      }),
    );
    detailItems.forEach((item) => {
      const itemName = item.market_hash_name?.trim();
      const quantity = getQuantity(item);
      if (!itemName || quantity === 0) return;
      quantities.set(itemName, (quantities.get(itemName) || 0) + quantity);

      const averageCost = averageCosts.get(reportItemKey(itemName))
        || itemTransactionCosts.get(reportItemKey(itemName));
      portfolioAverageCosts.push({
        portfolioName,
        currency,
        itemName,
        quantity,
        // Only show a price when the transaction history reproduces the
        // current holding. This avoids displaying a misleading cost basis for
        // an item whose history is incomplete.
        ...(averageCost && Math.abs(averageCost.quantity - quantity) < 0.000001
          ? { averageCost: averageCost.averageCost }
          : {}),
      });
    });
  }

  return {
    quantities,
    portfolioAverageCosts,
    portfolioCount: portfolios.length,
    excludedPortfolioCount: availablePortfolios.length - portfolios.length,
  };
}

/** Avoid exposing response details that might include request credentials. */
export function getPriceEmpireErrorMessage(error: any) {
  const status = error?.response?.status;
  if (status === 401) return 'PriceEmpire rejected the saved API key.';
  if (status === 403) return 'The saved PriceEmpire key does not have Portfolio API access.';
  if (status === 429) return 'PriceEmpire API rate limit was reached. Try the export again later.';
  if (status) return `PriceEmpire portfolio request failed (HTTP ${status}).`;
  return 'Could not connect to PriceEmpire. Check the internet connection and try again.';
}

export function reportItemKey(itemName: string) {
  return itemName
    .replace(/,\s*(Factory New|Minimal Wear|Field-Tested|Well-Worn|Battle-Scarred)$/i, ' ($1)')
    .replace(/\s+/g, ' ')
    .trim()
    .toLocaleLowerCase();
}

export type { PriceEmpirePortfolioAverageCost, PriceEmpireTransaction };
